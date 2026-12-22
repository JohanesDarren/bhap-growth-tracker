use reqwest::{Client, Url, header::HeaderValue};
use serde_json::Value;
use std::{env, sync::LazyLock, time::Duration};
use vercel_runtime::{Error, Request};

const COOKIE_PREFIX: &str = "__Secure-neon-auth.";
const SESSION_COOKIE: &str = "__Secure-neon-auth.session_token";
static CLIENT: LazyLock<Client> = LazyLock::new(|| {
    Client::builder()
        .timeout(Duration::from_secs(10))
        .redirect(reqwest::redirect::Policy::none())
        .build()
        .expect("Auth HTTP client")
});

pub fn origin() -> String {
    env::var("BHAP_APP_ORIGIN").unwrap_or_else(|_| "https://bhap-growth-tracker.vercel.app".into())
}

pub fn same_origin(req: &Request) -> bool {
    req.headers().get("origin").and_then(|v| v.to_str().ok()) == Some(origin().as_str())
}

pub fn cookies(req: &Request) -> String {
    req.headers()
        .get_all("cookie")
        .iter()
        .filter_map(|v| v.to_str().ok())
        .flat_map(|line| line.split(';').map(str::trim))
        .filter(|cookie| cookie.starts_with(COOKIE_PREFIX))
        .collect::<Vec<_>>()
        .join("; ")
}

pub fn first_party_cookie(value: &HeaderValue) -> Option<HeaderValue> {
    let mut attributes = value.to_str().ok()?.split(';').map(str::trim);
    let cookie = attributes.next()?;
    if !cookie.starts_with(COOKIE_PREFIX) {
        return None;
    }
    let mut result = format!("{cookie}; Path=/; Secure; HttpOnly; SameSite=Lax");
    for attribute in attributes {
        let name = attribute.split('=').next()?.trim();
        if name.eq_ignore_ascii_case("max-age") || name.eq_ignore_ascii_case("expires") {
            result.push_str("; ");
            result.push_str(attribute);
        }
    }
    HeaderValue::from_str(&result).ok()
}

pub async fn upstream(
    cookie_header: &str,
    path: &str,
    verifier: Option<&str>,
    data: Option<&Value>,
) -> Result<reqwest::Response, Error> {
    let base = env::var("NEON_AUTH_BASE_URL")?;
    let mut url = Url::parse(&format!("{}/{path}", base.trim_end_matches('/')))?;
    if url.scheme() != "https"
        || !url
            .host_str()
            .is_some_and(|host| host.ends_with(".neon.tech"))
    {
        return Err("Alamat Neon Auth tidak valid".into());
    }
    if let Some(verifier) = verifier {
        url.query_pairs_mut()
            .append_pair("neon_auth_session_verifier", verifier);
    }
    let method = if data.is_some() {
        reqwest::Method::POST
    } else {
        reqwest::Method::GET
    };
    let mut request = CLIENT
        .request(method, url)
        .header("origin", origin())
        .header("x-neon-auth-middleware", "true")
        .header("cookie", cookie_header);
    if let Some(data) = data {
        request = request.json(data);
    }
    Ok(request.send().await?)
}

pub fn verified_email(session: &Value) -> Option<&str> {
    let user = session.get("user")?;
    session.get("session")?.as_object()?;
    if user.get("emailVerified")?.as_bool()? {
        user.get("email")?.as_str()
    } else {
        None
    }
}

pub async fn identity(cookie_header: &str) -> Result<Option<String>, Error> {
    if !cookie_header.split(';').any(|cookie| {
        cookie
            .trim()
            .split_once('=')
            .is_some_and(|(name, value)| name == SESSION_COOKIE && !value.is_empty())
    }) {
        return Ok(None);
    }
    let response = upstream(cookie_header, "get-session", None, None).await?;
    if response.status().is_server_error() {
        return Err("Layanan Neon Auth tidak tersedia".into());
    }
    if !response.status().is_success() {
        return Ok(None);
    }
    let session: Value = response.json().await?;
    Ok(verified_email(&session).map(str::to_ascii_lowercase))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_verified_sessions_identify_a_member() {
        let email = "darren@example.test";
        assert_eq!(
            verified_email(&serde_json::json!({"user":{"email":email,"emailVerified":true}})),
            None
        );
        assert_eq!(
            verified_email(
                &serde_json::json!({"session":{},"user":{"email":email,"emailVerified":false}})
            ),
            None
        );
        assert_eq!(
            verified_email(
                &serde_json::json!({"session":{},"user":{"email":email,"emailVerified":true}})
            ),
            Some(email)
        );
    }

    #[test]
    fn auth_cookie_is_host_only_and_keeps_logout_expiry() {
        let value = HeaderValue::from_static(
            "__Secure-neon-auth.session_token=; Domain=example.com; Path=/auth; Max-Age=0; Partitioned",
        );
        let cookie = first_party_cookie(&value).unwrap();
        assert_eq!(
            cookie,
            "__Secure-neon-auth.session_token=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0"
        );
        assert!(first_party_cookie(&HeaderValue::from_static("unrelated=1")).is_none());
    }
}

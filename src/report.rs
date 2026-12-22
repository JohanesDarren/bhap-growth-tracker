use serde_json::Value;
use std::fmt::Write;
fn items(v: &Value) -> &[Value] {
    v["items"].as_array().map(Vec::as_slice).unwrap_or(&[])
}
fn field<'a>(v: &'a Value, k: &str) -> &'a str {
    v[k].as_str().unwrap_or("")
}
fn sleep_average(item: &Value) -> Option<String> {
    let minutes = item["average_minutes"].as_u64()?;
    Some(format!("Rata-rata tidur {} jam {} menit ({} malam)", minutes / 60, minutes % 60, item["nights"]))
}
pub fn description(v: &Value) -> String {
    let mut out = format!(
        "Halo {},\n\nRekap {} sampai {} (WIB).\n",
        field(v, "name"),
        field(v, "start"),
        field(v, "end")
    );
    for r in items(v) {
        let _ = writeln!(
            out,
            "{}: {}/{} hari lengkap. Evaluasi: {} tercapai, {} terlewat, {} belum dapat dinilai.",
            field(r, "label"),
            r["filled"],
            r["expected"],
            r["met"],
            r["missed"],
            r["pending"]
        );
        if let Some(duration) = sleep_average(r) { let _ = writeln!(out, "  {duration}."); }
        if let Some(days) = r["incomplete_days"].as_array() {
            let dates = days.iter().filter_map(Value::as_str).collect::<Vec<_>>().join(", ");
            let _ = writeln!(out, "  Belum lengkap pada {dates}.");
        }
    }
    out
}
// Basic PDF with one horizontal completion chart per habit. All offsets are byte offsets.
fn caption(x: i32, y: i32, size: i32, s: &str) -> String {
    let ascii: String = s
        .chars()
        .map(|c| {
            if c.is_ascii_graphic() || c == ' ' {
                c
            } else {
                ' '
            }
        })
        .collect();
    let safe = ascii
        .replace('\\', "\\\\")
        .replace('(', "\\(")
        .replace(')', "\\)");
    format!("0.12 0.19 0.15 rg BT /F {size} Tf {x} {y} Td ({safe}) Tj ET\n")
}
pub fn pdf(v: &Value) -> Vec<u8> {
    let mut objects = vec![
        String::from("<< /Type /Catalog /Pages 2 0 R >>"),
        String::new(),
        String::from("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"),
    ];
    let mut pages = Vec::new();
    let mut rows = items(v).to_vec();
    if let Some(weeks) = v["weeks"].as_array() {
        for week in weeks {
            for item in items(week) {
                let mut row = item.clone();
                row["label"] = serde_json::json!(format!(
                    "Pekan {} | {}",
                    field(week, "end"),
                    field(item, "label")
                ));
                rows.push(row);
            }
        }
    }
    for page in 0..rows.len().div_ceil(8).max(1) {
        let mut stream = caption(42, 785, 22, "BHAP | Laporan bulanan");
        stream += &caption(42, 751, 14, field(v, "name"));
        stream += &caption(
            42,
            728,
            11,
            &format!("{} sampai {} WIB", field(v, "start"), field(v, "end")),
        );
        stream += &caption(
            42,
            700,
            10,
            "Panjang batang menunjukkan kelengkapan pengisian harian.",
        );
        for (i, r) in rows.iter().skip(page * 8).take(8).enumerate() {
            let y = 657 - i as i32 * 76;
            stream += &caption(42, y, 13, field(r, "label"));
            let filled = r["filled"].as_u64().unwrap_or(0);
            let expected = r["expected"].as_u64().unwrap_or(0);
            let width = 400 * filled / expected.max(1);
            let _ = writeln!(
                stream,
                "0.8 0.9 0.94 rg 42 {} 400 8 re f 0.4 0.15 0.25 rg 42 {} {width} 8 re f",
                y - 16,
                y - 16
            );
            stream += &caption(
                42,
                y - 34,
                10,
                &format!(
                    "{filled}/{expected} hari terisi | Periode: {} tercapai, {} terlewat, {} belum dinilai",
                    r["met"], r["missed"], r["pending"]
                ),
            );
            if let Some(duration) = sleep_average(r) { stream += &caption(42, y-49, 10, &duration); }
        }
        let id = objects.len() + 1;
        pages.push(format!("{id} 0 R"));
        objects.push(format!("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F 3 0 R >> >> /Contents {} 0 R >>",id+1));
        objects.push(format!(
            "<< /Length {} >>\nstream\n{stream}endstream",
            stream.len()
        ));
    }
    objects[1] = format!(
        "<< /Type /Pages /Count {} /Kids [{}] >>",
        pages.len(),
        pages.join(" ")
    );
    let mut out = String::from("%PDF-1.4\n");
    let mut offsets = Vec::new();
    for (i, obj) in objects.iter().enumerate() {
        offsets.push(out.len());
        let _ = writeln!(out, "{} 0 obj\n{obj}\nendobj", i + 1);
    }
    let xref = out.len();
    let _ = writeln!(out, "xref\n0 {}\n0000000000 65535 f ", objects.len() + 1);
    for pos in offsets {
        let _ = writeln!(out, "{pos:010} 00000 n ");
    }
    let _ = writeln!(
        out,
        "trailer\n<< /Size {} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF",
        objects.len() + 1
    );
    out.into_bytes()
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    #[test]
    fn sleep_duration_appears_in_both_reports() {
        let v = json!({"items":[{"label":"Jam Tidur","average_minutes":405,"nights":2}]});
        assert!(description(&v).contains("6 jam 45 menit (2 malam)"));
        assert!(String::from_utf8(pdf(&v)).unwrap().contains("6 jam 45 menit"));
    }

    #[test]
    fn paginated_pdf_keeps_xref_offsets_and_weekly_detail() {
        let row = json!({"label":"Sambal","filled":7,"expected":7,"met":1,"missed":0,"pending":0});
        let v = json!({"name":"Anggota","start":"2026-02-01","end":"2026-02-28","items":vec![row.clone();8],
                     "weeks":[{"end":"2026-02-08","items":[row]}]});
        let bytes = pdf(&v);
        let content = std::str::from_utf8(&bytes).unwrap();
        assert!(content.contains("/Count 2"));
        assert!(content.contains("Pekan 2026-02-08 | Sambal"));
        let xref: usize = content
            .split("startxref\n")
            .last()
            .unwrap()
            .lines()
            .next()
            .unwrap()
            .parse()
            .unwrap();
        assert!(content[xref..].starts_with("xref\n"));
        assert!(description(&v).contains("7/7 hari lengkap"));
    }
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  dashboard,
  inbox,
  group as groupView,
  tracker,
} from "../public/views.js";
import { PGlite } from "@electric-sql/pglite";

test("aturan pengisian, privasi, periode, serta laporan", async () => {
  const db = await PGlite.create();
  const run = (q, args = []) => db.query(q, args);
  const value = async (q, args = []) => (await run(q, args)).rows[0].v;
  const action = (p, who = "d@example.test") =>
    value("select bhap.action($1,$2) v", [who, JSON.stringify(p)]);
  try {
    await db.exec(await readFile("db/001_tracker.sql", "utf8"));
    await db.exec(await readFile("db/002_actions.sql", "utf8"));
    await db.exec(await readFile("db/004_reflections_wake.sql", "utf8"));
    await db.exec("update bhap.members set email='d@example.test' where id=4");
    const legacy = await action({op:"state"});
    assert.equal(legacy.notifications, undefined);
    assert.match(dashboard(legacy), /Tracker pribadi/);
    assert.match(inbox(legacy), /belum tersedia pada versi server/);
    assert.match(tracker(legacy,"sleep"), /migrasi 006/);
    assert.doesNotMatch(tracker(legacy,"sleep"), /name="wake" type="time"/);
    await db.exec(await readFile("db/005_member_activity.sql", "utf8"));
    await db.exec(await readFile("db/006_sleep_duration.sql", "utf8"));
    await db.exec(`create or replace function bhap.today() returns date language sql stable as $$select date '2026-03-08'$$;
 update bhap.members set joined='2026-01-01';
 update bhap.rules set effective='2026-01-05';
 update bhap.members set email='d@example.test' where id=4;
 update bhap.members set email='v@example.test',admin=true where id=1;`);
    const s = await action({ op: "state" }),
      h = (k) => s.habits.find((h) => h.kind === k).id;
    const lastNight = {op:"state",day:"2026-03-07"};
    const pairHtml=tracker(await action(lastNight),"sleep");
    for (const field of ["sleep","wake"]) {
      assert.doesNotMatch(pairHtml.match(new RegExp('<input name="'+field+'"[^>]+>'))[0], /disabled/);
    }
    assert.equal((pairHtml.match(/data-form="sleepSession"/g)||[]).length,1);
    await action({op:"sleepSession",day:lastNight.day,sleep:{amount:1360,note:"Lelah"},wake:{amount:330,note:"Segar"}}, "v@example.test");
    const reloaded=await action(lastNight,"v@example.test");
    assert.equal(reloaded.sleepHistory[0].minutes,410);
    assert.equal(reloaded.morning.reflection,"Segar");
    assert.equal(reloaded.habits.find(h=>h.kind==="sleep").reflection,"Lelah");
    const log = s.notifications.find((item) => item.day === s.today);
    assert.match(log.detail, /Jam Bangun/);
    assert.equal(log.seen, false);
    assert.match(inbox(s), new RegExp('data-read-notice="' + log.id + '"'));
    assert.match(inbox(s), /aria-expanded="false"/);
    assert.match(inbox(s, log.id), /aria-expanded="true"/);
    assert.match(inbox(s, log.id), /Lihat tracker tanggal ini/);
    assert.match(inbox(s, log.id), /Hapus dari riwayat/);
    assert.match(dashboard(s), /Notifikasi saya/);
    for (const kind of ["wake", "sleep"])
      assert.match(tracker(s, kind), /name="wake" type="time"/);
    await assert.rejects(
      action({ op: "deleteNotice", id: log.id }, "v@example.test"),
      /tidak tersedia/,
    );
    await action({ op: "readNotice", id: log.id });
    const afterRead = await action({ op: "state" });
    assert.equal(afterRead.notifications.find((x) => x.id === log.id).seen, true);
    assert.doesNotMatch(inbox(afterRead, undefined, "unread"), new RegExp('data-open-notice="' + log.id + '"'));
    assert.match(inbox(afterRead, log.id, "unread"), new RegExp('data-open-notice="' + log.id + '"'));
    await action({ op: "deleteNotice", id: log.id });
    assert.ok(
      !(await action({ op: "state" })).notifications.some(
        (x) => x.id === log.id,
      ),
    );
    assert.equal(s.me.name, "Darren");
    assert.equal(s.members, null);
    await assert.rejects(action({ op: "state", member: 3 }), /Akses/);
    await assert.rejects(action({ op: "state" }, "unknown@example.test"));
    await action({
      op: "entry",
      habit: h("social"),
      day: "2026-03-01",
      amount: 0,
    });
    await assert.rejects(
      action({ op: "entry", habit: h("social"), day: "2026-02-28", amount: 0 }),
      /Tanggal/,
    );
    await assert.rejects(
      action({ op: "entry", habit: h("social"), day: "2026-03-09", amount: 0 }),
      /Tanggal/,
    );
    await action({
      op: "entry",
      habit: h("sleep"),
      day: "2026-03-02",
      amount: 30,
    });
    const group = await action({
      op: "group",
      span: "week",
      day: "2026-03-02",
    });
    assert.equal(group.length, 7);
    assert.equal(group[3].items.find((x) => x.kind === "sleep").filled, 0);
    const wake = h("wake");
    await run("update bhap.rules set cap=360 where habit=$1", [wake]);
    for (const [day, amount] of [
      ["2026-03-02", 330],
      ["2026-03-03", 360],
      ["2026-03-04", 420],
    ]) {
      await action({
        op: "entry",
        habit: wake,
        day,
        amount,
        note: "Bangun sendiri",
      });
    }
    const history = (await action({ op: "state", day: "2026-03-04" }))
      .clockHistory;
    assert.deepEqual(
      history.find((x) => x.kind === "wake" && x.day === "2026-03-04"),
      { kind: "wake", day: "2026-03-04", cap: 360, amount: 420 },
    );
    // Monday 00:30 means Tuesday morning. Pair it with Tuesday's 06:00.
    const nightState = await action({op:"state",day:"2026-03-02"});
    assert.equal(nightState.morning.entry.amount,360);
    assert.equal(nightState.sleepHistory[0].minutes,330);
    assert.match(tracker(nightState,"sleep"),/5 jam 30 menit/);
    assert.match(tracker(nightState,"sleep"),/data-form="sleepSession"/);
    await action({op:"sleepSession",day:"2026-03-03",sleep:{amount:1380,note:""},wake:{amount:420,note:"Bangun sendiri"}});
    await assert.rejects(action({op:"sleepSession",day:"2026-03-03",sleep:{amount:450,note:""},wake:{amount:420,note:""}}),/mendahului/);
    assert.equal((await action({op:"state",day:"2026-03-03"})).sleepHistory[0].minutes,480);
    assert.equal((await action({op:"state",day:"2026-03-04"})).sleepHistory[0].minutes,null);
    const weekly = { op: "group", span: "week", day: "2026-03-08" };
    await action({
      op: "weeklyReflection",
      day: weekly.day,
      note: "Pertahankan rutinitas pagi",
    });
    const live = await action({ op: "groupLive" });
    assert.equal(live.length, 7);
    assert.equal(live[3].items.find((x) => x.kind === "wake").filled, 3);
    assert.match(
      groupView(live, "live", s.today, s),
      /Pengisian minggu berjalan/,
    );
    assert.match(groupView(live, "live", s.today, s), /Bangun sendiri/);
    assert.match(
      inbox({ ...s, notifications: [] }),
      /Riwayat notifikasi kosong/,
    );
    const peer = (await action(weekly, "v@example.test"))[3];
    assert.equal(peer.items.find(x=>x.kind==="sleep").average_minutes,405);
    const morning = peer.items.find((x) => x.kind === "wake");
    assert.deepEqual([morning.met, morning.missed, morning.filled], [2, 1, 3]);
    assert.equal(morning.incomplete_days.length, 4);
    assert.equal(peer.reflections.filter((x) => x.kind === "wake").length, 3);
    assert.equal(
      peer.reflections.find((x) => x.kind === "weekly").body,
      "Pertahankan rutinitas pagi",
    );
    assert.equal(
      (await action({ op: "group", span: "week", day: "2026-03-01" }))[3]
        .reflections.length,
      0,
    );
    assert.equal(group[3].items.find((x) => x.kind === "sleep").missed, 1);
    await action({
      op: "entry",
      habit: h("sleep"),
      day: "2026-03-02",
      amount: 0,
    });
    assert.equal(
      (
        await action({ op: "group", span: "week", day: "2026-03-02" })
      )[3].items.find((x) => x.kind === "sleep").met,
      2,
    );
    assert.equal(
      (await action({ op: "target", habit: h("quiet"), span: "day", cap: 70 }))
        .effective,
      "2026-03-09",
    );
    assert.equal(
      (await action({ op: "state" })).habits.find((h) => h.kind === "quiet")
        .rule.cap,
      60,
    );
    const add = await action({
      op: "add",
      mode: "count",
      label: "Sambal",
      cap: 3,
      span: "week",
    });
    assert.equal(add.effective, "2026-03-09");
    await db.exec(
      "update bhap.rules set effective='2026-03-02' where habit=(select id from bhap.habits where member=4 and label='Sambal')",
    );
    const diet = (await action({ op: "state" })).habits.find(
      (h) => h.label === "Sambal",
    );
    await action({ op: "entry", habit: diet.id, day: "2026-03-02", amount: 2 });
    await action({ op: "entry", habit: diet.id, day: "2026-03-03", amount: 2 });
    const habits = (
      await action({ op: "group", span: "week", day: "2026-03-02" })
    )[3].items;
    assert.equal(habits.find((x) => x.label === "Sambal").missed, 1);
    assert.equal(
      await value(
        "select bhap.period_end('2026-02-11','month','2026-01-05')::text v",
      ),
      "2026-02-28",
    );
    assert.equal(
      await value(
        "select bhap.period_end('2026-01-14','fortnight','2026-01-05')::text v",
      ),
      "2026-01-18",
    );
    await db.exec(
      "select bhap.prepare_reports();select bhap.prepare_reports();",
    );
    assert.equal(
      await value(
        "select count(*)::int v from bhap.deliveries where period='month' and ending='2026-02-28'",
      ),
      2,
    );
    const reports = (await action({ op: "state" })).notifications;
    assert.ok(reports.some((n) => n.kind === "week" && n.day === s.today));
    assert.ok(
      reports.some(
        (n) => n.kind === "month" && n.detail.includes("catatan lengkap"),
      ),
    );
    assert.equal(
      (await action({ op: "report", day: "2026-02-28" })).name,
      "Darren",
    );
  } finally {
    await db.close();
  }
});

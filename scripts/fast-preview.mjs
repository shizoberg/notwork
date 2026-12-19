import { readFileSync } from "node:fs";
export async function preview({ sandbox, registry, ctx, network, handlers, origin }) {
  const event = "19-aralik-2026",
    ev = await registry.getEvent(event);
  await (
    await sandbox.load("_launch-datasets")
  ).changeLaunchDataset(ev, {
    action: "createDataset",
    mode: "demo",
    activate: true,
    name: "Fast • Prova",
  });
  const call = async (action, rest = {}, service = "event-network") => {
    const r = await handlers[service](
      new Request(origin + "/api/local", {
        method: "POST",
        headers: { "content-type": "application/json", origin },
        body: JSON.stringify({ event, action, ...rest }),
      }),
      {},
    );
    if (!r.ok) throw Error(await r.text());
    return r.json();
  };
  const people = [];
  const fields = ["tasarım", "yazılım", "pazarlama", "girişimcilik", "içerik"];
  const portraits = ["deniz", "ece", "mert"].map(
    (name) =>
      "data:image/jpeg;base64," +
      readFileSync(
        new URL("../public/brand/route-demo-" + name + ".jpg", import.meta.url),
      ).toString("base64"),
  );
  const surnames =
    "Kaya Yıldız Aydın Şen Akın Demir Yılmaz Çelik Koç Arslan Aslan Kurt Öz Güneş Deniz Eren Polat".split(
      " ",
    );
  const participantCount = process.argv.includes("--large-match") ? 198 : 60;
  for (let i = 0; i < participantCount; i++) {
    const topic = fields[i % 5],
      needs = fields[(i + 1) % 5];
    people.push(
      await call("launchGuest", {
        firstName:
          "Deniz Ada Ege Melis Can İpek Aslı Cem Defne Ali Mert Ela".split(" ")[i % 12] +
          " " +
          surnames[Math.floor(i / 12)],
        email: "fast" + i + "@example.org",
        jobTitle: topic + " uzmanı",
        intro: topic + " alanında ekiplerle yeni ürünler geliştiriyorum.",
        offers: [topic],
        offersDetail: topic + " konusunda mentorluk sunabilirim.",
        needs: needs + " alanında proje ortağı arıyorum.",
        eventConsent: true,
      }),
    );
    if (process.argv.includes("--guided") && i < 3)
      await call("launchProfilePhoto", {
        accessToken: people[i].accessToken,
        photoDataUrl: portraits[i],
      });
  }
  await ctx.runWithEventRequestContext(event, "matchlab", () =>
    network.startMatchLaunch(network.getEventNetworkStore()),
  );
  await ctx.runWithEventRequestContext(event, "matchlab", async () => {
    for (let i = 0; i < Math.ceil(participantCount / 5); i++)
      await network.processMatchLaunch(network.getEventNetworkStore());
  });
  const match = await call("match", { accessToken: people[0].accessToken });
  console.log("match", !!match.group);
  await ctx.runWithEventRequestContext(event, "matchlab", async () => {
    const { encounters } = await sandbox.load("_encounters"),
      store = network.getEventNetworkStore(),
      db = network.getEventNetworkDatasetInfo();
    if (db.mode !== "demo") throw Error("wrong mode");
    const run = async (actor, op, args = {}) => {
      const r = await encounters(store, db.keyPrefix, { op, ...args }, actor);
      if (!r.ok) throw Error(await r.text());
      return r.json();
    };
    const d = await run(null, "collect", { revision: 0 });
    for (const p of people)
      await run(
        {
          id: p.participant.id,
          publicCode: p.participant.publicCode,
          jobTitle: p.jobTitle,
          intro: p.intro,
          name: [p.profile.firstName, p.profile.lastName].join(" ").trim(),
        },
        "join",
        {
          need: "Proje ortağı",
          offer: "Tasarım deneyimi",
          interest: "Ürün geliştirme",
        },
      );
    await run(null, "settings", {
      revision: 1,
      names: d.names,
      questions: d.questions,
      contexts: [
        "İlk 10 müşteriye nasıl ulaşırız?",
        "Ekip içinde güven kurmak",
        "Bir fikri prototipe dönüştürmek",
        "İlk yatırımcı görüşmesi",
        "Toplulukta aidiyet",
        "İçerik üretiminde yapay zekâ",
        "Yeni bir şehre açılmak",
        "Yaratıcı ekiplerde liderlik",
        "Fiyatlandırmayı test etmek",
        "Tasarımda erişilebilirlik",
        "İş ortağı seçmek",
        "İlk kullanıcı görüşmesi",
        "Yerel üretim",
        "Sosyal etki",
        "Ortak çalışma",
      ],
    });
    if (process.argv.includes("--workshop"))
      await run(null, "points", {
        revision: 2,
        ideal: 5,
        points: ["Sahne önü", "Fuaye", "Bahçe"].map((name, i) => ({
          name,
          active: true,
          capacity: Math.max(25, Math.ceil(participantCount / 3)),
          info: ["Perdenin solunda", "Girişin yanında", "Işıkların altında"][i],
        })),
      });
    if (process.argv.includes("--guided")) {
      const five = process.argv.includes("--produce");
      for (let revision = 3; revision < (five ? 6 : 4); revision++)
        await run(null, "guided", {
          revision,
          cafe: true,
          theme: "Kendi kafeni tasarla",
          challenge: "İnsanlar sizin kafenize neden gelir ve hangi özel ürün için geri döner?",
        });
      const round = five ? 3 : 1;
      for (const p of people.slice(1)) {
        const a = { id: p.participant.id };
        await run(a, "arrive", { round });
        if (five) await run(a, "duty", { round, text: p.profile.firstName + " · ekip üyesi" });
      }
      const demoSeat = (await run({ id: people[0].participant.id }, "read")).table;
      for (const p of people.slice(1)) {
        const a = { id: p.participant.id, name: p.profile.firstName };
        if ((await run(a, "read")).table.number !== demoSeat.number) continue;
        await run(a, "note", {
          round,
          kind: "Not",
          text: five ? "İlk fikri ben not alabilirim." : "Sahnenin solundayım, mavi gömlekliyim 👋",
        });
        break;
      }
      if (five && process.argv.includes("--showcase")) {
        const admin = await run(null, "read");
        const my = (await run({ id: people[0].participant.id }, "read")).table.number;
        const actors = people.map((p) => ({ id: p.participant.id }));
        const groups = new Map();
        for (const a of actors) {
          const n = (await run(a, "read")).table.number;
          if (!groups.has(n)) groups.set(n, []);
          groups.get(n).push(a);
        }
        let i = 0;
        for (const [n, team] of groups) {
          if (n === my && !process.argv.includes("--cafe-results")) continue;
          if (n === my) await run(actors[0], "arrive", { round });
          const idea = [
            ["Kıyı", "Tuz", "Denize bakan bir okuma kafesi", "Deniz tuzlu latte"],
            ["Mutfak", "Nar", "Mahalle fırını ve ortak masa", "Narlı çörek"],
            ["Atlas", "Rota", "Seyahat kitapları ve haritalar", "Kakuleli kahve"],
          ][i++] || [
            "Ekip " + n,
            ["Limon", "Mola", "Ada", "Avlu", "Duru", "Pera", "Kum", "Nisan", "Koru"][i - 4],
            "Sessiz bir bahçede birlikte çalışma ve kahve molası",
            "Portakallı soğuk kahve",
          ];
          await run(team[0], "claim", { round, version: 0 });
          for (const [index, text] of idea.entries())
            await run(team[0], "project", { round, index, text });
          await run(team[0], "picture", {
            round,
            seatNumber: n,
            slot: "space",
            image:
              "data:image/jpeg;base64," +
              readFileSync("public/nodes-app/assets/community-cover.jpg").toString("base64"),
          });
          await run(team[0], "publish", {
            round,
            pitch:
              ["Her fincanda bir sayfa.", "Mahallenin ortak sofrası.", "Bir kahve, yeni bir rota."][
                i - 1
              ] || "Şehrin içinde sakin bir mola.",
          });
          if (i === 3 && !process.argv.includes("--cafe-results")) break;
        }
        if (process.argv.includes("--cafe-results")) {
          const { atomicState } = await sandbox.load("_atomic-state");
          await atomicState(
            store,
            db.keyPrefix + "/encounters-v1.json",
            () => null,
            (s) => {
              s.rounds.at(-1).started -= 901000;
              return s;
            },
          );
          const results = await run(null, "read");
          if (results.poll !== "open") throw Error("Oylama açılmadı");
          for (const [j, entry] of results.creations.entries()) {
            for (const [k, actor] of actors.slice(1, 14).entries()) {
              if (groups.get(entry.number).includes(actor)) continue;
              await run(actor, "vote", {
                voteRound: round,
                number: entry.number,
                scores: [5 - (j % 4), 3 + ((k + j) % 3), 5 - ((k + j) % 2)],
              });
            }
          }
        } else await run(null, "openVote", { revision: admin.revision });
      }
    } else {
      await run(null, "start", {
        revision: process.argv.includes("--workshop") ? 3 : 2,
        workshop: process.argv.includes("--workshop"),
      });
      if (process.argv.includes("--workshop")) {
        const first = (await run({ id: people[0].participant.id }, "read")).table.number;
        for (const p of people.slice(1)) {
          const a = { id: p.participant.id, name: p.profile.firstName };
          if ((await run(a, "read")).table.number === first) {
            await run(a, "arrive", { round: 1 });
            await run(a, "note", {
              round: 1,
              kind: "Yapabilirim",
              text: "İlk prototipi çizebilirim. Kim kullanıcılarla konuşmak ister?",
            });
            break;
          }
        }
        const examples = [
          ["Bir pilot seçin", "Beş görüşme yapın", "Geri bildirim toplayın"],
          ["Yerel üreticiler için ortak satış ağı"],
          ["Cuma günü ilk müşteri görüşmesini birlikte hazırlayacağız."],
          ["Çevirmenler bağlam ve kültür danışmanlığına odaklanacak."],
          ["Doğa yürüyüşü", "Analog fotoğraf", "Caz"],
          ["İzmir’de öğrencilere açık bir prototip atölyesi kuracağız."],
        ];
        const seen = new Set();
        for (const p of people) {
          const actor = { id: p.participant.id },
            { table } = await run(actor, "read");
          if (seen.has(table.number)) continue;
          seen.add(table.number);
          if (p === people[0]) continue;
          await run(actor, "arrive", { round: 1 });
          await run(actor, "solve", { round: 1, swaps: 0, outputs: examples[table.task] });
          if (seen.size === 7) break;
        }
      }
    }
    const topics = [
      "yapay zekâ|sürdürülebilirlik|oyun|tasarım|sağlık|enerji|mimari|müzik|eğitim|robotik|uzay|Yerel üreticileri aynı platformda buluşturmak",
      "ekip|yatırım|mentorluk|iletişim|yazılım|satış|ihracat|pazarlama|finans|tasarım|ürün|İlk müşterilerime ulaşmak istiyorum",
      "fotoğraf|kodlama|araştırma|sunum|çizim|dans|seramik|video|iletişim|satış|gitar|Yeni bir ürünü kullanıcılarla test etmek",
    ];
    for (const [i, p] of people.entries()) {
      const id = p.participant.id,
        group = await network.getActiveMatch(store, id);
      if (!group) continue;
      const to = group.participantIds.find((x) => x !== id);
      for (const [j, question] of d.questions.entries()) {
        const text = topics[j].split("|")[Math.floor(12 * (i / participantCount) ** 2)];
        const out = await run({ id, group }, "answer", { question, groupId: group.id, to, text });
        await run({ id: to }, "approve", {
          answerId: out.answers.find((a) => a.sent && !a.visible).id,
        });
      }
    }
    console.log("answers", (await run(null, "read")).answers.length);
  });
  const wc = await handlers["event-wordcloud"](
    new Request(origin + "/api/event-products/wordcloud?event=" + event + "&action=results"),
    {},
  );
  const qs = (await wc.json()).questions.filter((q) => q.isActive);
  for (let i = 0; i < 25; i++)
    await call(
      "submit",
      {
        answers: qs.map((q, j) => ({
          questionId: q.id,
          answer: "merak cesaret ilham ekip tasarım teknoloji sanat fikir güven emek deneyim".split(
            " ",
          )[((i % ((i % 10) + 1)) + j) % 11],
        })),
      },
      "event-wordcloud",
    );
  return people[0].accessToken;
}

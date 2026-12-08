"use strict";
window.HorimiyaJournal = function ({
  panel,
  index,
  t,
  alive,
  profile,
  episode,
}) {
  const store = "jj-horimiya-journal:" + profile + ":" + index;
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem(store) || "{}") || {};
  } catch {}
  const box = document.createElement("fieldset");
  panel.append(box);
  function element(tag, text, parent = box) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }
  function button(text, act, parent = box) {
    const el = element("button", text, parent);
    el.type = "button";
    el.onclick = () => {
      if (alive()) act();
    };
    return el;
  }
  const fields = {};
  function note(id, es, en) {
    const label = element("label", t(es, en));
    const field = element("textarea", "", label);
    field.rows = 2;
    field.maxLength = 1200;
    field.value = data[id] || "";
    fields[id] = field;
    return field;
  }
  function pick(id, es, en, opts) {
    const label = element("label", t(es, en)),
      select = element("select", "", label);
    for (const [val, a, b] of opts) {
      element("option", t(a, b), select).value = val;
    }
    select.value = data[id] || opts[0][0];
    fields[id] = select;
    return select;
  }
  function sketch() {
    const board = element("div");
    board.className = "h-pixels";
    board.setAttribute("role", "group");
    board.setAttribute("aria-label", t("Mosaico de dibujo", "Drawing mosaic"));
    const colors = ["#372b42", "#f4aca4", "#f6cf88", "#87bdcb"];
    let cells = Array.isArray(data.pixels) ? data.pixels.slice(0, 64) : [];
    for (let i = 0; i < 64; i++) {
      const cell = button(
        "",
        () => {
          cells[i] = ((cells[i] || 0) + 1) % 4;
          paint();
        },
        board,
      );
      function paint() {
        const n = cells[i] || 0;
        cell.style.background = colors[n];
        cell.setAttribute(
          "aria-label",
          t("Casilla ", "Cell ") +
            (i + 1) +
            " · " +
            t(
              ["vacía", "rosa", "oro", "azul"][n],
              ["empty", "pink", "gold", "blue"][n],
            ),
        );
      }
      paint();
    }
    element(
      "p",
      t(
        "Toca una casilla para alternar entre cuatro colores.",
        "Tap a tile to cycle through four colors.",
      ),
    );
    return () => cells;
  }
  element("legend", t(episode[0], episode[1]));
  const other = state.profile.handle === "jesus" ? "Julie" : "Yisus";
  const opts = (...pairs) => pairs.map(([a, b], i) => [String(i), a, b]);
  let pixels;
  switch (index) {
    case 0:
      pixels = sketch();
      note(
        "letter",
        "Tres facetas que quiero que conozcas",
        "Three sides of me I want you to know",
      );
      break;
    case 1:
      note(
        "guess",
        "Mi predicción sobre un hábito de " + other,
        "My guess about a habit of " + other,
      );
      note(
        "card",
        "Después de preguntar, completa su ficha de personaje",
        "After asking, complete their character card",
      );
      break;
    case 2:
      for (let i = 1; i <= 3; i++)
        note(
          "quality" + i,
          "Cualidad " + i + " de " + other,
          "Quality " + i + " I admire in " + other,
        );
      break;
    case 3:
      for (let i = 1; i <= 5; i++)
        note(
          "coupon" + i,
          "Cupón " + i + " · Te invito a…",
          "Coupon " + i + " · Let me treat you to…",
        );
      break;
    case 4:
      note("sentence", "Cuando escucho tu voz…", "When I hear your voice…");
      note(
        "voice",
        "Guion opcional para leer en llamada",
        "Optional script to read on a call",
      );
      if (window.MediaRecorder && navigator.mediaDevices?.getUserMedia) {
        const tray = element("div"),
          hint = element(
            "p",
            t(
              "Graba hasta un minuto para escuchar aquí. El audio se descarta al salir.",
              "Record up to one minute to listen here. Audio is discarded when you leave.",
            ),
            tray,
          );
        const audio = element("audio", "", tray);
        audio.controls = true;
        audio.hidden = true;
        let recorder,
          stream,
          url,
          pending = false;
        function discard() {
          if (recorder?.state === "recording") recorder.stop();
          stream?.getTracks().forEach((track) => track.stop());
          if (url) URL.revokeObjectURL(url);
          url = null;
          audio.removeAttribute("src");
          audio.hidden = true;
        }
        const record = button(
          t("Grabar mensaje", "Record message"),
          async () => {
            if (pending) return;
            if (recorder?.state === "recording") {
              recorder.stop();
              return;
            }
            pending = true;
            try {
              discard();
              stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
              });
              if (!alive() || !box.isConnected) {
                discard();
                return;
              }
              recorder = new MediaRecorder(stream);
              const chunks = [];
              recorder.ondataavailable = (e) => chunks.push(e.data);
              const timer = setInterval(() => {
                if (!alive() || !box.isConnected) {
                  clearInterval(timer);
                  discard();
                }
              }, 200);
              const limit = setTimeout(() => {
                if (recorder.state === "recording") recorder.stop();
              }, 60000);
              recorder.onstop = () => {
                clearInterval(timer);
                clearTimeout(limit);
                stream.getTracks().forEach((track) => track.stop());
                if (alive() && box.isConnected) {
                  url = URL.createObjectURL(
                    new Blob(chunks, { type: recorder.mimeType }),
                  );
                  audio.src = url;
                  audio.hidden = false;
                  record.textContent = t("Grabar de nuevo", "Record again");
                }
              };
              recorder.start();
              record.textContent = t("Detener grabación", "Stop recording");
            } catch {
              discard();
              hint.textContent = t(
                "Micrófono no disponible. Puedes usar el guion.",
                "Microphone unavailable. You can use the script.",
              );
            } finally {
              pending = false;
            }
          },
          tray,
        );
        button(
          t("Borrar audio", "Delete audio"),
          () => {
            if (recorder?.state === "recording") return;
            discard();
            record.textContent = t("Grabar mensaje", "Record message");
          },
          tray,
        );
      }
      break;
    case 5:
      pick(
        "outfit",
        "Diseña el atuendo de la cita",
        "Style your date outfit",
        opts(
          ["Azul marino y crema", "Navy and cream"],
          ["Vino y chocolate", "Burgundy and chocolate"],
          ["Negro y rosa", "Black and rose"],
        ),
      );
      note(
        "recipe",
        "Nuestra bebida o botana y cómo prepararla",
        "Our drink or snack and how to make it",
      );
      break;
    case 6:
      note(
        "destination",
        "Si pudiera aparecer a tu lado, iríamos a…",
        "If I could appear beside you, we would go to…",
      );
      note(
        "letter",
        "Abre esta carta cuando me extrañes",
        "Open this letter when you miss me",
      );
      break;
    case 7: {
      const prompts = [
        [
          "Cuenta un momento en que te ganaron los nervios.",
          "Tell a story about a time you got nervous.",
        ],
        [
          "Invéntale un título de anime a esta cita.",
          "Invent an anime title for this date.",
        ],
        ["Baila diez segundos de cumbia.", "Dance ten seconds of cumbia."],
        [
          "Imita cómo pido un helado de vainilla.",
          "Act out how I order vanilla ice cream.",
        ],
      ];
      let n = 0;
      const card = element("p", t(...prompts[n]));
      button(t("Otra tarjeta", "Another card"), () => {
        n = (n + 1) % prompts.length;
        card.textContent = t(...prompts[n]);
      });
      note(
        "moment",
        "El momento que me hizo reír",
        "The moment that made me laugh",
      );
      break;
    }
    case 8:
      for (let i = 1; i <= 5; i++) {
        note(
          "es" + i,
          "Frase " + i + " en español",
          "Phrase " + i + " in Spanish",
        );
        note("en" + i, "Mi versión en inglés", "My English version");
      }
      break;
    case 9:
      pick(
        "palette",
        "Color de hoy",
        "Today’s color",
        opts(
          ["Azul tranquilo", "Calm blue"],
          ["Rosa alegre", "Happy pink"],
          ["Oro curioso", "Curious gold"],
        ),
      );
      pixels = sketch();
      break;
    case 10: {
      const quiz = [
        [
          "¿Qué pediría para una cita en casa?",
          "What would I choose for a date at home?",
        ],
        [
          "¿Qué canción me sacaría a bailar?",
          "Which song would get me dancing?",
        ],
        [
          "¿Qué recuerdo llevaría en una foto?",
          "Which memory would I keep in a photo?",
        ],
      ];
      quiz.forEach(([a, b], i) => note("quiz" + i, a, b));
      break;
    }
    case 11:
      note(
        "near",
        "Una salida que podemos hacer pronto",
        "A date we can plan soon",
      );
      note("far", "Un viaje para soñar", "A trip to dream about");
      note(
        "future",
        "Una nota para nuestro yo del futuro",
        "A note for our future selves",
      );
      break;
    case 12:
      note(
        "scene",
        "La escena que nos recordó a nosotros",
        "The scene that reminded us of us",
      );
      note(
        "recreate",
        "Nuestra primera cita en tres viñetas",
        "Our first date in three panels",
      );
      break;
  }
  const dateLabel = element("label", t("Fecha de la cita", "Date together"));
  fields.date = element("input", "", dateLabel);
  fields.date.type = "date";
  fields.date.value = data.date || "";
  note(
    "parallel",
    "Nuestro paralelo · ¿qué momento de ustedes te recordó el episodio?",
    "Our parallel · what moment of yours did the episode bring back?",
  );
  const actions = element("div"),
    status = element("p");
  status.setAttribute("role", "status");
  button(
    t("Guardar en mi cuaderno", "Save to my journal"),
    () => {
      const entry = Object.fromEntries(
        Object.entries(fields).map(([k, v]) => [k, v.value]),
      );
      if (pixels) entry.pixels = pixels();
      try {
        localStorage.setItem(store, JSON.stringify(entry));
        data = entry;
        status.textContent = t(
          "Guardado en este perfil y dispositivo.",
          "Saved on this profile and device.",
        );
      } catch {
        status.textContent = t(
          "No se pudo guardar. Conserva una copia.",
          "Could not save. Keep a copy.",
        );
      }
    },
    actions,
  );
  button(
    t("Tapar respuestas", "Cover answers"),
    () => {
      const hidden = box.classList.toggle("h-covered");
      cover.textContent = hidden
        ? t("Revelar juntos", "Reveal together")
        : t("Tapar respuestas", "Cover answers");
    },
    actions,
  );
  const cover = actions.lastElementChild;
  button(
    t("Borrar este recuerdo", "Delete this memory"),
    () => {
      if (
        !confirm(
          t(
            "¿Borrar el recuerdo de esta cita en este perfil?",
            "Delete this date’s memory from this profile?",
          ),
        )
      )
        return;
      try {
        localStorage.removeItem(store);
        box.remove();
        window.HorimiyaJournal({ panel, index, t, alive, profile, episode });
      } catch {
        status.textContent = t("No se pudo borrar.", "Could not delete.");
      }
    },
    actions,
  );
};

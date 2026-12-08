"use strict";
window.HorimiyaRoom = function ({ area, t, alive, id, selected, selectDate }) {
  const room = document.createElement("details");
  room.className = "h-panel";
  area.querySelector(".h-progress").after(room);
  function add(parent, tag, value) {
    const el = document.createElement(tag);
    el.textContent = value;
    parent.append(el);
    return el;
  }
  function control(label, act) {
    const el = add(room, "button", label);
    el.type = "button";
    el.onclick = act;
    return el;
  }
  add(room, "summary", t("Sala para ver juntos", "Watch together"));
  add(
    room,
    "p",
    t(
      "En llamada, abran la sala en ambos teléfonos. En persona pueden usar un solo cuaderno. Cada quien controla su reproductor y su pista de audio.",
      "On a call, open the room on both phones. In person, you can use one journal. Each of you controls your own player and audio track.",
    ),
  );
  let session = null,
    busy = false,
    offset = 0,
    nextRead = 0;
  const status = add(room, "p", "");
  status.setAttribute("role", "status");
  const meter = add(room, "output", "");
  async function sync(action) {
    if (!alive() || busy) return;
    busy = true;
    try {
      const data = await rpc("jj_horimiya_watch", {
        p_action: action,
        p_episode: selected() + 1,
        p_code: session?.room_code || null,
      });
      if (!alive()) return;
      const previous = session;
      session = data;
      if (data) {
        offset = Date.parse(data.server_time) - Date.now();
        status.textContent =
          t("Sala de la cita ", "Room for date ") +
          data.episode +
          " · Yisus " +
          (data.jesus_ready ? "✓" : "…") +
          " · Julie " +
          (data.julisa_ready ? "✓" : "…");
      } else
        status.textContent = t("Aún no hay sala abierta.", "No room open yet.");
      if (previous?.starts_at !== data?.starts_at) meter.textContent = "";
    } catch {
      if (alive()) {
        status.textContent = t(
          "Sin conexión con la sala. Reintentando…",
          "Room offline. Reconnecting…",
        );
        session = null;
        meter.textContent = "";
      }
    } finally {
      busy = false;
      paint();
    }
  }
  const open = control(t("Abrir sala de pareja", "Open couple room"), () =>
    sync("open"),
  );
  const join = control(
    t("Ir a la cita de la sala", "Go to the room’s date"),
    () => {
      if (session) selectDate(session.episode - 1);
    },
  );
  const change = control(
    t("Usar mi cita seleccionada", "Use my selected date"),
    () => sync("episode"),
  );
  const ready = control(t("Estoy listo/a", "I’m ready"), () => sync("ready"));
  const start = control(t("Cuenta regresiva", "Countdown"), () =>
    sync("start"),
  );
  const pause = control(t("Pausar y reagrupar", "Pause and regroup"), () =>
    sync("pause"),
  );
  function paint() {
    if (!alive()) return;
    const matches = session?.episode === selected() + 1;
    open.hidden = !!session;
    join.hidden = change.hidden = !session || matches;
    ready.disabled =
      busy || !matches || !!session?.[state.profile.handle + "_ready"];
    start.disabled =
      busy ||
      !matches ||
      !session?.jesus_ready ||
      !session?.julisa_ready ||
      !!session.starts_at;
    pause.disabled = busy || !session;
    if (session?.starts_at) {
      const seconds = Math.ceil(
        (Date.parse(session.starts_at) - Date.now() - offset) / 1000,
      );
      meter.textContent =
        seconds > 0
          ? String(seconds)
          : t("¡Reproduzcan ahora!", "Press play now!");
    } else meter.textContent = "";
  }
  paint();
  room.ontoggle = () => {
    if (room.open) sync("read");
  };
  const timer = setInterval(() => {
    if (!alive() || !room.isConnected) {
      clearInterval(timer);
      return;
    }
    if (!room.open || document.hidden) return;
    paint();
    if (Date.now() >= nextRead) {
      nextRead = Date.now() + 2500;
      sync("read");
    }
  }, 250);
  const album = document.createElement("details");
  album.className = "h-panel";
  area.append(album);
  add(
    album,
    "summary",
    t("Álbum · Nuestros paralelos", "Album · Our parallels"),
  );
  const list = add(album, "ol", ""),
    download = add(
      album,
      "button",
      t("Exportar mis recuerdos", "Export my memories"),
    );
  function entries() {
    return Array.from({ length: 13 }, (_, i) => {
      try {
        return JSON.parse(
          localStorage.getItem("jj-horimiya-journal:" + id + ":" + i),
        );
      } catch {
        return null;
      }
    });
  }
  function refresh() {
    list.replaceChildren();
    entries().forEach((entry, i) => {
      const item = add(list, "li", "");
      const b = add(item, "button", t("Cita ", "Date ") + (i + 1));
      b.onclick = () => selectDate(i);
      add(
        item,
        "span",
        entry?.parallel ||
          (entry
            ? t("Recuerdo guardado", "Saved memory")
            : t("Página en blanco", "Blank page")),
      );
    });
  }
  album.ontoggle = () => {
    if (album.open && alive()) refresh();
  };
  download.onclick = () => {
    if (!alive()) return;
    const blob = new Blob(
      [JSON.stringify({ format: "JxJ/1", dates: entries() }, null, 2)],
      { type: "application/json" },
    );
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Horimiya-JxJ-" + state.profile.handle + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  };
};

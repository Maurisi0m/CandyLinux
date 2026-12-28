export type DownloadKind =
  | "direct"
  | "sourceforge"
  | "magnet"
  | "torrent"
  | "checksum"
  | "signature";

export type DesktopId = "kde" | "hyprland" | "gnome" | "xfce" | "cosmic";

export interface DownloadOption {
  key: DownloadKind;
  label: string;
}

export const DOWNLOAD_OPTIONS: DownloadOption[] = [
  { key: "direct", label: "Direct" },
  { key: "sourceforge", label: "SourceForge" },
  { key: "magnet", label: "Magnet" },
  { key: "torrent", label: "Torrent" },
  { key: "checksum", label: "Checksum" },
  { key: "signature", label: "Signature" },
];

export const HOW_TO_DOWNLOAD = [
  {
    title: "1. Descarga",
    descriptionPrefix: "Ve a ",
    linkText: "Descargar",
    descriptionSuffix: " y elige una opción. Los enlaces de la ISO se publicarán ahí.",
  },
  {
    title: "2. Graba la USB",
    description:
      "Pasa la ISO a una memoria USB con balenaEtcher o Ventoy. Se borrará lo que tenga.",
  },
  {
    title: "3. Instala",
    description:
      "Arranca el equipo desde la USB y sigue el instalador gráfico. Antes, respalda tus archivos.",
  },
];

export const FEATURES = [
  {
    title: "Listo para jugar",
    description:
      "Paquete opcional con Steam, Lutris, Gamescope, GameMode, MangoHud y Wine, más kernel Zen si lo quieres.",
  },
  {
    title: "Ágil con poca memoria",
    description:
      "Swap comprimido con zram y earlyoom para evitar que el equipo se congele.",
  },
  {
    title: "Internet siempre activo",
    description: "Sin ahorro de energía en el Wi-Fi y con reconexión automática.",
  },
  {
    title: "Instalador gráfico",
    description:
      "Una pregunta por pantalla, en español, con mapa de tus discos antes de tocar nada.",
  },
  {
    title: "Apps sin complicaciones",
    description: "Tienda Bazaar con miles de aplicaciones de Flathub.",
  },
  {
    title: "Ciberseguridad en Xfce",
    description:
      "Herramientas seleccionadas y BlackArch, solo para auditorías autorizadas.",
  },
];

export interface DesktopItem {
  id: DesktopId;
  label: string;
  mediaType: "video" | "image";
  src: string;
  poster?: string;
  alt: string;
  caption: string;
  embedded?: boolean;
}

export const DESKTOPS: DesktopItem[] = [
  {
    id: "kde",
    label: "KDE Plasma",
    mediaType: "video",
    src: "/v1.mp4",
    poster: "/p1.jpg",
    alt: "Video de KDE Plasma",
    caption: "Completo y muy personalizable. Video de Candy Linux con KDE Plasma.",
  },
  {
    id: "hyprland",
    label: "Hyprland",
    mediaType: "image",
    src: "/assets/hyprland-mockup.webp",
    alt: "Maqueta de Hyprland",
    caption: "Mosaico de ventanas, todo con el teclado. Imagen ilustrativa.",
    embedded: true,
  },
  {
    id: "gnome",
    label: "GNOME",
    mediaType: "video",
    src: "/v2.mp4",
    poster: "/p2.jpg",
    alt: "Video de GNOME",
    caption: "Sencillo y limpio. Video de GNOME.",
  },
  {
    id: "xfce",
    label: "Xfce",
    mediaType: "image",
    src: "/xfce.jpg",
    alt: "Escritorio Xfce",
    caption: "Ligero, con la opción de ciberseguridad. Ejemplo del escritorio Xfce.",
  },
  {
    id: "cosmic",
    label: "COSMIC",
    mediaType: "image",
    src: "/cosmic.jpg",
    alt: "Escritorio COSMIC",
    caption: "El escritorio nuevo de System76, hecho en Rust. Ejemplo del escritorio COSMIC.",
  },
];

export const PERFORMANCE_ITEMS = [
  {
    title: "Red BBR",
    description: "Control de congestión TCP BBR con cola fq.",
  },
  {
    title: "Discos y memoria",
    description: "Planificador de E/S ajustado y compresión zstd en zram.",
  },
  {
    title: "candy-boost",
    description: "Activa o desactiva el modo de rendimiento con un comando.",
  },
];

export type WikiCategoryId = "all" | "inicio" | "sistema" | "gaming" | "comandos";

export interface WikiCategory {
  id: WikiCategoryId;
  label: string;
}

export const WIKI_CATEGORIES: WikiCategory[] = [
  { id: "all", label: "Todo" },
  { id: "inicio", label: "Inicio e instalación" },
  { id: "sistema", label: "Sistema y escritorios" },
  { id: "gaming", label: "Gaming y rendimiento" },
  { id: "comandos", label: "Comandos y seguridad" },
];

export interface WikiBlock {
  type: "p" | "ul" | "pre" | "note";
  text?: string;
  items?: Array<string | { bold?: string; code?: string; rest: string }>;
  code?: string;
}

export interface WikiEntry {
  id: string;
  category: Exclude<WikiCategoryId, "all">;
  summary: string;
  subtitle: string;
  icon:
    | "info"
    | "download"
    | "layers"
    | "cpu"
    | "monitor"
    | "package"
    | "gamepad"
    | "zap"
    | "terminal"
    | "keyboard"
    | "shield"
    | "palette"
    | "wrench"
    | "harddrive"
    | "refresh"
    | "activity"
    | "moon";
  blocks: WikiBlock[];
}

export const WIKI_ITEMS: WikiEntry[] = [
  {
    id: "requisitos",
    category: "inicio",
    summary: "Sobre el sistema y requisitos",
    subtitle: "Arch rolling release, 20 GB de disco, UEFI/BIOS",
    icon: "info",
    blocks: [
      {
        type: "ul",
        items: [
          "Basado en Arch Linux, rolling release.",
          "Disco: mínimo 20 GB; con Xfce de ciberseguridad, 40 GB.",
          "RAM: diseñado para funcionar desde 1 GB (todavía sin medir).",
          "Arranque con GRUB, en equipos UEFI o BIOS, con animación propia (Plymouth).",
        ],
      },
    ],
  },
  {
    id: "instalador",
    category: "inicio",
    summary: "Instalador",
    subtitle: "Asistente gráfico en español con ext4 o btrfs",
    icon: "download",
    blocks: [
      {
        type: "ul",
        items: [
          "Gráfico, a pantalla completa y sin escritorio de fondo.",
          "Detecta otros sistemas en el menú de arranque.",
          "Teclado con buscador y prueba de teclas.",
          "Discos: vista «ahora / quedará así», ext4 o btrfs, swap y /home opcionales (/home automático desde 64 GB) y modo manual.",
          "Guarda tu red Wi-Fi en el sistema instalado.",
        ],
      },
    ],
  },
  {
    id: "instalar-sistema",
    category: "inicio",
    summary: "Instalar el sistema",
    subtitle: "Orden paso a paso desde que arranca la USB",
    icon: "harddrive",
    blocks: [
      {
        type: "p",
        text: "La ISO arranca en el instalador gráfico. Te pregunta, en orden: idioma, ubicación, teclado, red, nombre de la máquina, contraseña de root, usuario, contraseña, escritorio, programas, particiones y confirmación.",
      },
      {
        type: "note",
        text: "Haz una copia de tus archivos antes de tocar los discos.",
      },
    ],
  },
  {
    id: "junto-a-windows",
    category: "inicio",
    summary: "Instalar junto a Windows",
    subtitle: "Dual-boot usando espacio libre de tu disco",
    icon: "layers",
    blocks: [
      {
        type: "p",
        text: "La opción «Instalar junto a» usa espacio libre que ya exista. Reduce antes la partición de Windows desde la Administración de discos.",
      },
    ],
  },
  {
    id: "construir-iso",
    category: "inicio",
    summary: "Construir la ISO",
    subtitle: "Compila tu propia imagen con build.sh en Arch",
    icon: "wrench",
    blocks: [
      {
        type: "p",
        text: "En Arch Linux, con internet y al menos 15 GB libres, entra en la carpeta del proyecto y ejecuta:",
      },
      { type: "pre", code: "sudo ./build.sh" },
      { type: "p", text: "La ISO queda en out/." },
    ],
  },
  {
    id: "base-incluida",
    category: "sistema",
    summary: "Base incluida en todos los escritorios",
    subtitle: "PipeWire, Mesa/Vulkan, NTFS y tienda Bazaar",
    icon: "package",
    blocks: [
      {
        type: "ul",
        items: [
          "Red: NetworkManager y wpa_supplicant.",
          "Bluetooth: BlueZ.",
          "Audio: PipeWire y WirePlumber.",
          "Gráficos: Mesa y Vulkan.",
          "Juegos: GameMode y MangoHud.",
          "Compatibilidad con discos NTFS, fuentes Noto y JetBrains Mono.",
          "Tienda Bazaar (Flathub).",
        ],
      },
    ],
  },
  {
    id: "drivers-video",
    category: "sistema",
    summary: "Controladores de video",
    subtitle: "Detección automática para NVIDIA, AMD e Intel",
    icon: "cpu",
    blocks: [
      {
        type: "p",
        text: "El instalador detecta tu tarjeta e instala los controladores de NVIDIA (módulos abiertos), AMD o Intel.",
      },
    ],
  },
  {
    id: "escritorios-detalle",
    category: "sistema",
    summary: "Escritorios",
    subtitle: "Apps incluidas en KDE, Hyprland, GNOME, Xfce y COSMIC",
    icon: "monitor",
    blocks: [
      {
        type: "ul",
        items: [
          { bold: "KDE Plasma:", rest: " Konsole, Dolphin, Kate, Firefox, Spectacle, Ark y Gwenview." },
          { bold: "Hyprland:", rest: " Waybar, Kitty, Wofi, Mako, Dolphin, Firefox, capturas e historial del portapapeles." },
          { bold: "GNOME:", rest: " GNOME completo, Tweaks y Firefox." },
          { bold: "Xfce:", rest: " complementos de Xfce, iconos Papirus y Firefox." },
          { bold: "COSMIC:", rest: " escritorio en Rust y Firefox." },
        ],
      },
    ],
  },
  {
    id: "programas-opcionales",
    category: "sistema",
    summary: "Programas opcionales",
    subtitle: "LibreOffice, GIMP, OBS, VLC, Git y fuentes extra",
    icon: "package",
    blocks: [
      {
        type: "ul",
        items: [
          "LibreOffice, VLC, GIMP, Inkscape, OBS Studio y Thunderbird.",
          "Git, htop y fastfetch.",
          "Fuentes extra y emojis.",
        ],
      },
    ],
  },
  {
    id: "apariencia",
    category: "sistema",
    summary: "Apariencia",
    subtitle: "Fondos Candy, Plymouth y tema propio en fastfetch",
    icon: "palette",
    blocks: [
      {
        type: "ul",
        items: [
          "Fondos Candy: caramelo, gominola, menta, noche dulce, piruleta y seguridad, además de los originales de cada escritorio.",
          "Logo y colores propios en el arranque, el menú y fastfetch.",
        ],
      },
    ],
  },
  {
    id: "gaming-paquete",
    category: "gaming",
    summary: "Gaming",
    subtitle: "Steam, Lutris, Gamescope, Wine Staging y kernel Zen",
    icon: "gamepad",
    blocks: [
      {
        type: "ul",
        items: [
          "Steam, Lutris, Gamescope, Wine Staging y librerías de 32 bits.",
          "power-profiles-daemon y reglas para mandos.",
          "Kernel Zen opcional.",
          "En Xfce: solo Steam, Lutris y Wine, sin ajustes de rendimiento ni Zen.",
        ],
      },
    ],
  },
  {
    id: "rendimiento-memoria",
    category: "gaming",
    summary: "Rendimiento y ahorro de memoria",
    subtitle: "zram zstd, earlyoom, BBR y planificadores de disco",
    icon: "zap",
    blocks: [
      {
        type: "ul",
        items: [
          "zram con zstd, hasta 8 GB.",
          "earlyoom cierra el proceso más pesado antes de que el equipo se congele.",
          "Planificador según el disco: none (NVMe), mq-deadline (SSD) y bfq (disco duro).",
          "Red con BBR y fq.",
          "Ajustes de memoria y límites de archivos para juegos (no en Xfce).",
          "Registros del sistema limitados a 50 MB.",
        ],
      },
    ],
  },
  {
    id: "juegos-comandos",
    category: "gaming",
    summary: "Juegos y rendimiento",
    subtitle: "Cómo usar candy-boost y candy-gamemode en Steam",
    icon: "gamepad",
    blocks: [
      { type: "p", text: "Con el paquete Gaming instalado:" },
      { type: "pre", code: "candy-boost on\ncandy-boost off\ncandy-boost estado" },
      { type: "p", text: "En las opciones de lanzamiento de Steam:" },
      { type: "pre", code: "candy-gamemode %command%" },
    ],
  },
  {
    id: "uso-memoria",
    category: "gaming",
    summary: "Ver el uso de memoria",
    subtitle: "Consulta rápida de RAM y zram desde terminal",
    icon: "activity",
    blocks: [{ type: "pre", code: "candy-ram" }],
  },
  {
    id: "recuperar-suspension",
    category: "gaming",
    summary: "Recuperar la suspensión",
    subtitle: "Reactiva sleep/hibernate si activaste red siempre activa",
    icon: "moon",
    blocks: [
      {
        type: "p",
        text: "Si dejaste marcado «Mantener internet siempre activo», ejecuta y reinicia:",
      },
      {
        type: "pre",
        code: "sudo systemctl unmask sleep.target suspend.target hibernate.target hybrid-sleep.target suspend-then-hibernate.target\nsudo rm /etc/systemd/logind.conf.d/10-candy-siempre-activo.conf",
      },
    ],
  },
  {
    id: "herramientas-propias",
    category: "comandos",
    summary: "Herramientas propias",
    subtitle: "Comandos candy-update, candy-boost, candy-ram y más",
    icon: "terminal",
    blocks: [
      {
        type: "ul",
        items: [
          { code: "candy-update", rest: ": actualiza el sistema." },
          { code: "candy-boost on | off | estado", rest: ": modo rendimiento (requiere el paquete Gaming)." },
          { code: "candy-gamemode %command%", rest: ": para Steam." },
          { code: "candy-ram", rest: ": uso de memoria." },
          { code: "candy-welcome", rest: ": guía de atajos." },
          { code: "candy-seguridad", rest: ": herramientas de seguridad." },
          "Icono en la bandeja que avisa de actualizaciones de pacman y Flatpak.",
        ],
      },
    ],
  },
  {
    id: "atajos-principales",
    category: "comandos",
    summary: "Atajos principales",
    subtitle: "Teclas rápidas para Hyprland y KDE Plasma",
    icon: "keyboard",
    blocks: [
      {
        type: "ul",
        items: [
          "Super + F1: guía de atajos (Hyprland).",
          "Hyprland: Super + Enter (terminal), D (menú), E (archivos), B (navegador), A (tienda), U (actualizar), Q (cerrar), F (pantalla completa).",
          "KDE: Super + Enter (terminal), E (archivos), B (navegador), W (vista general), D (mostrar escritorio), 1 a 4 (cambiar de escritorio).",
        ],
      },
    ],
  },
  {
    id: "actualizar-sistema",
    category: "comandos",
    summary: "Actualizar el sistema",
    subtitle: "Actualiza pacman y Flatpak en ventana o terminal",
    icon: "refresh",
    blocks: [
      {
        type: "pre",
        code: "candy-update         # con ventana\ncandy-update --cli   # en la terminal",
      },
    ],
  },
  {
    id: "ciberseguridad-categorias",
    category: "comandos",
    summary: "Ciberseguridad (solo Xfce)",
    subtitle: "Herramientas de redes, web, Wi-Fi, forense y BlackArch",
    icon: "shield",
    blocks: [
      { type: "p", text: "Categorías:" },
      {
        type: "ul",
        items: [
          "Reconocimiento y redes: nmap, masscan y más.",
          "Web: sqlmap, ZAP, Burp Suite.",
          "Contraseñas: John, Hashcat, Hydra.",
          "Wi-Fi: Aircrack-ng, Kismet.",
          "Tráfico: Wireshark, Bettercap.",
          "Explotación: Metasploit, BloodHound.",
          "Ingeniería inversa: Ghidra, radare2.",
          "Forense: Autopsy, Sleuth Kit.",
          "Privacidad: Tor, OpenVPN, WireGuard.",
        ],
      },
      {
        type: "note",
        text: "Úsalas solo en equipos propios o con permiso escrito del dueño.",
      },
    ],
  },
  {
    id: "ciberseguridad-comandos",
    category: "comandos",
    summary: "Ciberseguridad (comandos Xfce)",
    subtitle: "Listar, activar repositorio e instalar base de seguridad",
    icon: "shield",
    blocks: [
      {
        type: "pre",
        code: "candy-seguridad lista\nsudo candy-seguridad repo\nsudo candy-seguridad instalar base",
      },
      {
        type: "note",
        text: "Úsalas solo en equipos propios o con permiso escrito del dueño.",
      },
    ],
  },
];

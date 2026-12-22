// Header photos from Unsplash (Unsplash License). Each one is credited under the photo, on the page
// that shows it. Each one is stored in three widths in public/img/headers/.

export interface HeaderPhoto {
  /** The file name without its width, e.g. 'circuit-board' for circuit-board-1280.jpg. */
  name: string
  /** Size of the 1280px file, so the layout doesn't jump while it loads. */
  width: number
  height: number
  /** What the photo shows, for the credits. */
  subject: string
  author: string
  /** The photo's own page on Unsplash. */
  url: string
  /** A short muted loop (Pexels License) that plays over the photo on wide screens. */
  video?: { file: string; author: string; url: string }
}

export const photoWidths = [640, 1280, 1920] as const

export const headerPhotos = {
  home: {
    name: 'circuit-board',
    width: 1280,
    height: 853,
    subject: 'Close-up of a black circuit board',
    author: 'Alexandre Debiève',
    url: 'https://unsplash.com/photos/macro-photography-of-black-circuit-board-FO7JIlwjOtU',
    video: {
      file: '/video/circuit-board.mp4',
      author: 'Tima Miroshnichenko',
      url: 'https://www.pexels.com/video/printed-circuit-board-close-up-6754820/',
    },
  },
  whatIBring: {
    name: 'code-screen',
    width: 1280,
    height: 854,
    subject: 'Code on a screen',
    author: 'Chris Ried',
    url: 'https://unsplash.com/photos/a-computer-screen-with-a-bunch-of-code-on-it-ieic5Tq8YMk',
  },
  nowBuilding: {
    name: 'circuit-breakers',
    width: 1280,
    height: 761,
    subject: 'Wiring and terminal blocks in an electrical panel (cropped)',
    author: 'Mark Kats',
    url: 'https://unsplash.com/photos/white-circuit-breakers-oj1zW_PNI4k',
  },
  work: {
    name: 'network-cables',
    width: 1280,
    height: 853,
    subject: 'Blue network cables in a server rack',
    author: 'Scott Rodgerson',
    url: 'https://unsplash.com/photos/a-bunch-of-blue-wires-connected-to-each-other-PSpf_XgOM5w',
    video: {
      file: '/video/network-cables.mp4',
      author: 'MrColo',
      url: 'https://www.pexels.com/video/a-close-up-video-of-cable-wires-connected-on-a-motherboard-7140937/',
    },
  },
  /** Not a page header: the background of the How I work band on Home. */
  howIWork: {
    name: 'code-glow',
    width: 1280,
    height: 820,
    subject: 'Code on two screens with a warm glow',
    author: 'Fotis Fotopoulos',
    url: 'https://unsplash.com/photos/smartphone-and-computer-monitors-with-code-6sAl6aQ4OWI',
    video: {
      file: '/video/code-typing.mp4',
      author: 'kaboompics',
      url: 'https://www.pexels.com/video/woman-typing-codes-6346228/',
    },
  },
  school: {
    name: 'keyboard',
    width: 1280,
    height: 853,
    subject: 'A keyboard in front of two screens of code',
    author: 'Fotis Fotopoulos',
    url: 'https://unsplash.com/photos/black-computer-keyboard-DuHKoV44prg',
  },
} satisfies Record<string, HeaderPhoto>

/** The photo next to the strengths on What I bring (Unsplash License). */
export const sidePhoto = {
  src: '/img/photos/panel-test-1280.jpg',
  srcSmall: '/img/photos/panel-test-640.jpg',
  width: 1280,
  height: 960,
  author: 'Toolmash Expo',
  url: 'https://unsplash.com/photos/electrician-testing-electrical-panel-with-multimeter-PkHf7BUWbtk',
}

/** A free stock photo (Unsplash or Pexels License), credited where it is shown. */
export interface StockPhoto {
  file: string
  author: string
  /** The photo's own page. */
  url: string
  site: 'Unsplash' | 'Pexels'
}

/** The strip above the footer: my own electrical work photos mixed with stock photos of the
 * shipyard, building and factory work I have no photos of. The stock ones are credited under it. */
export const stripPhotos: ({ file: string; hue: 'gold' | 'green' } & Partial<StockPhoto>)[] = [
  { file: '/img/photos/strip-ship-switchboard.jpg', hue: 'gold', author: 'Dmitrijs Safrans', url: 'https://unsplash.com/photos/a-control-room-filled-with-lots-of-electronic-equipment-2CakbXfm_gM', site: 'Unsplash' },
  { file: '/img/photos/strip-board-wired.jpg', hue: 'green' },
  { file: '/img/photos/strip-cable-trays.jpg', hue: 'gold', author: 'Valentin Lacoste', url: 'https://unsplash.com/photos/concrete-ceiling-with-red-pipes-and-cable-trays-KsLbHArxEuU', site: 'Unsplash' },
  { file: '/img/photos/strip-distribution-board.jpg', hue: 'green' },
  { file: '/img/photos/strip-control-cabinet.jpg', hue: 'gold', author: 'Raymond Sime', url: 'https://unsplash.com/photos/open-industrial-electrical-control-panel-with-wires-and-modules-NAchd3UmxXo', site: 'Unsplash' },
  { file: '/img/photos/strip-five-pole-plug.jpg', hue: 'green' },
  { file: '/img/photos/strip-junction-box.jpg', hue: 'gold' },
  { file: '/img/photos/strip-ship-dry-dock.jpg', hue: 'green', author: 'Thomas Lohmann', url: 'https://unsplash.com/photos/a-large-red-and-black-boat-being-worked-on-h8m5XN7D_ac', site: 'Unsplash' },
  { file: '/img/photos/strip-relay-rig.jpg', hue: 'gold' },
  { file: '/img/photos/strip-socket-wiring.jpg', hue: 'green', author: 'Ksenia Chernaya', url: 'https://www.pexels.com/photo/an-electrician-using-pliers-to-repair-the-ac-power-plugs-and-sockets-5691588/', site: 'Pexels' },
  { file: '/img/photos/strip-sockets-switches.jpg', hue: 'gold' },
  { file: '/img/photos/strip-clamp-meter.jpg', hue: 'green', author: 'Hobi industri', url: 'https://unsplash.com/photos/black-and-yellow-clamp-meter-NLBJ2I0lNr4', site: 'Unsplash' },
]

/** Unsplash asks that links back to it say where they come from. */
export const withReferral = (url: string) => `${url}?utm_source=edmuoni_portfolio&utm_medium=referral`

/** Where a stock photo's credit links to: Unsplash asks for the referral, Pexels doesn't. */
export const creditUrl = (photo: StockPhoto) =>
  photo.site === 'Unsplash' ? withReferral(photo.url) : photo.url

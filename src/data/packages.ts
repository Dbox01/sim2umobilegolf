export interface Tier {
  id: string
  name: string
  tagline: string
  image: string
  specs: { h: string; w: string; d: string }
  isCustomQuote: boolean
  /** Price at minHours. Every hour beyond that adds hourlyRate. */
  basePrice: number
  hourlyRate: number
  minHours: number
  durations: number[]
  /** Build time on site before your start. Happens outside your booked hours. */
  setupTime: string
  bestFor: string[]
  /**
   * A constraint on this enclosure that someone should know BEFORE they pick
   * it, not on the day. Renders under the dimensions on the Packages page.
   *
   * Only set it where there is a real limitation. A note on every tier is
   * noise, and the reader stops seeing the one that matters.
   */
  note?: string
  /**
   * Draws the badge — "Most Booked" on the home page cards, "POPULAR" on the
   * pricing selector.
   *
   * SET IT ON ONE TIER ONLY. Two badges is no badge: the whole point is to
   * point at a single default for someone who has not decided yet, and the
   * claim has to stay true — it says most booked, so it should be the one
   * that actually is.
   */
  popular?: boolean
}

/**
 * Live pricing carried over from the current site.
 * Backyard has a special 3-hour rate of R3,500; every other hour is
 * basePrice + (hours - 4) * hourlyRate.
 */
export const TIERS: Tier[] = [
  {
    id: 'backyard',
    name: 'Backyard Budget',
    tagline: 'Braais, birthdays and intimate gatherings at home.',
    image: '/enclosure-backyard.webp',
    specs: { h: '2.5m', w: '3.1m', d: '5.0m' },
    isCustomQuote: false,
    basePrice: 3500,
    hourlyRate: 800,
    minHours: 3,
    durations: [3, 4, 5, 6, 7, 8],
    setupTime: '1 hour',
    bestFor: ['Home parties', 'Birthdays', 'Braai days', 'Small groups'],
  },
  {
    id: 'outdoor',
    name: 'Outdoor Enclosure',
    tagline: 'The premium footprint for wine estates, weddings and large events.',
    image: '/enclosure-outdoor.webp',
    specs: { h: '3.3m', w: '4.6m', d: '5.3m' },
    isCustomQuote: false,
    basePrice: 6000,
    hourlyRate: 1500,
    minHours: 4,
    durations: [4, 5, 6, 7, 8],
    setupTime: '2 hours',
    bestFor: ['Weddings', 'Estate events', 'Golf days', 'Large guest lists'],
    /* Daylight beats every projector made, and outdoors there is no dimming
       the room. Saying so here rather than on the day: an organiser who has
       pictured a projected fairway and gets a screen has been disappointed,
       even though the golf is identical and the screen is easier to see. */
    note: 'Daytime events run on display screens rather than a projector — no projector competes with daylight outdoors. The screens come with the booking, and after dark we project.',
  },
  {
    id: 'corporate',
    name: 'Corporate Indoor',
    tagline: 'Sleek, professional footprint for conferences and brand activations.',
    image: '/enclosure-indoor.webp',
    specs: { h: '2.6m', w: '3.5m', d: '5.0m' },
    isCustomQuote: true,
    basePrice: 0,
    hourlyRate: 0,
    minHours: 4,
    durations: [4, 8],
    setupTime: '3 hours',
    bestFor: ['Conferences', 'Trade shows', 'Team building', 'Brand activations'],
    popular: true,
  },
]

/**
 * Deterministic thousands separator.
 *
 * Do NOT swap this for toLocaleString(). Node and the browser resolve
 * locale data differently, so the server-rendered price and the hydrated
 * price disagree and React throws a hydration mismatch on every page that
 * displays one.
 */
export function formatRand(amount: number): string {
  return `R ${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
}

/**
 * basePrice covers the minimum booking; every hour beyond it adds hourlyRate.
 * One rule for all tiers — no per-tier special cases.
 */
export function priceFor(tier: Tier, hours: number): string {
  if (tier.isCustomQuote) return 'Custom Quote'
  return formatRand(tier.basePrice + (hours - tier.minHours) * tier.hourlyRate)
}

export const INCLUDED_IN_EVERY_PACKAGE = [
  'Full mobile simulator setup and calibration',
  'Driving range mode, games and full course play',
  'Shot tracking stats and skills challenges',
  'Closest-to-the-pin and longest drive competitions',
  'Professional on-site technician running the session',
  'Complete setup and pack-down either side of your event',
]

export interface AddOn {
  name: string
  price: string
  /**
   * The ONE line on the card. Keep it under about twelve words.
   *
   * The cards used to carry the whole `detail` paragraph each, and three
   * paragraphs side by side is a wall of text nobody reads — the card stops
   * selling and starts explaining. The card's job is to make someone curious
   * enough to open it; `detail` does the explaining once they have.
   */
  blurb: string
  /** The full description. Shown only inside the popup. */
  detail: string
  /**
   * Photos for the popup. Cloudinary names, or a /path to a file in public/.
   *
   * Leave it off and the popup is text only, which is fine — better than a
   * picture that does not show the thing being described.
   */
  images?: string[]
  /** Which icon the card draws. See ADDON_ICONS in AddOnCards.tsx. */
  icon: 'print' | 'leaderboard' | 'camera'
  /**
   * Set when the add-on is delivered by a partner rather than by us.
   *
   * The card is drawn in the partner's colours: a solid banner across the
   * top, then their gradient behind the body.
   *
   * `accent` and `body` exist because tinting the body breaks the card's
   * normal palette. Our gold price manages only 2:1 against these pale
   * stops — effectively invisible — and the usual grey body text sits under
   * 4.5:1. Both are overridden here rather than left to fail quietly.
   * Measured worst cases: heading 10.3:1, price 7.0:1, body 6.1:1.
   */
  partner?: {
    name: string
    logo?: string
    /**
     * Their website, linked from the popup.
     *
     * Opens in a new tab with rel="noopener noreferrer" — a partner link is
     * the one place on this site that sends someone away, so it should not
     * take the page with it.
     */
    url?: string
    /**
     * Which way round the supplied logo file is drawn.
     *
     * 'light' — a pale mark meant for dark backgrounds. It goes straight onto
     * the banner with no chip behind it; a white chip would erase it.
     * 'dark'  — a dark mark, which needs a light chip to sit on.
     *
     * This is not cosmetic. RuNic's file is a near-white monogram, and the
     * original white chip made it vanish entirely — a partner card with an
     * empty square where the logo should be. Set it to match the file.
     */
    logoInk?: 'light' | 'dark'
    theme: {
      /** Solid banner across the top, and the text that sits on it. */
      band: string
      bandInk: string
      /** Gradient behind the heading, price and description. */
      from: string
      via: string
      to: string
      /** Price colour, replacing gold. */
      accent: string
      /** Description colour, replacing grey. */
      body: string
    }
  }
}

/**
 * The add-ons, quoted alongside the package.
 *
 * ------------------------------------------------------------
 *  ADD-ONS THAT ARE NOT AGREED YET GO IN addons.draft.ts
 * ------------------------------------------------------------
 * Not in this file behind a flag. A first attempt staged the photography
 * add-on here with `draft: true` and filtered it out before rendering — which
 * looked safe and wasn't: Vite still bundles anything this module references,
 * so an unagreed price sat in the public JavaScript where anyone could read
 * it. Nothing imports addons.draft.ts, so nothing ships it.
 */
export const ADD_ONS: AddOn[] = [
  /**
   * EVENT PHOTOGRAPHY — delivered by RuNic Studios, not by us.
   *
   * Listed first deliberately. It is the only card carrying a partner's
   * colours, so it anchors the row and makes the point that we have a real
   * partner rather than a loose referral. If you would rather lead with our
   * own two services, move this object to the end of the array — nothing
   * else has to change.
   *
   * Agreed with Dylan 23 Sep: R900 per hour, covering every photo taken and
   * all the editing, with no per-image charge. Hours are settled per event,
   * which is why the copy sends that to the quote rather than naming a
   * number the card cannot keep.
   *
   * NOT agreed, and therefore NOT claimed anywhere in this card:
   *   · Usage rights. The copy says the images are delivered, never that
   *     they are the client's to use commercially, and never that Sim2U may
   *     publish them. Get both in writing before adding either line — the
   *     gallery is exactly where a corporate client's photos would end up.
   *   · Turnaround. No date is promised here for the same reason.
   */
  {
    name: 'Event Photography',
    icon: 'camera',
    /* Hand-written to match the other two ("No charge", "R2,000") rather
       than formatRand, which puts a space after the R.

       Not "From R900" — the rate itself is fixed at R900, and "From" would
       suggest the hourly figure can climb. What varies is the hours. */
    price: 'R900 / hour',
    blurb: 'A photographer on site. Every image edited and delivered.',
    /* "Nothing extra per photo" is the line worth keeping — an hourly rate
       invites the reader to assume image packages and print fees are coming,
       and this one genuinely has none. */
    detail:
      'A professional photographer on site while the simulator runs, capturing your guests playing rather than posing. Every image is edited afterwards and delivered to you, with nothing extra charged per photo. We agree the hours when we quote your event, so you pay for the stretch of the day that matters rather than the whole booking.',
    partner: {
      name: 'RuNic Studios',
      /* Their own colours, read off runicstudios.co.za: the blush-to-
         periwinkle gradient from their hero, with their indigo and a
         deepened rose for the text. Used as a band across the top of the
         card, not as the card's background — a card repainted end to end in
         a partner's palette reads as an advert pasted into the page rather
         than a service we stand behind.

         Both ink colours were checked against all three gradient stops:
         indigo clears 6.8:1 at worst, the rose 6.1:1. If you change a stop,
         re-check them — pale gradients hide unreadable text very well. */
      theme: {
        /* Their indigo, solid across the banner — the loud bit. */
        band: '#374375',
        bandInk: '#FFFFFF',
        /* Their hero gradient, lightened so dark text clears 4.5:1 on it. */
        from: '#F7E6DF',
        via: '#FFFCF5',
        to: '#E3E6F5',
        /* Gold would sit at 2:1 on that gradient, grey body text at 3.9:1.
           These replace them: 7.0:1 and 6.1:1 respectively. */
        accent: '#6E3F46',
        body: '#4A5568',
      },
      /* Their file, self-hosted in public/partners/ — never hotlinked from
         their site. Supplied as a 1000px transparent PNG; cropped to the
         monogram and resampled to 400px square.

         It is their pale variant (#FFFCF5), the one meant for dark grounds,
         which is why logoInk says 'light'. On the white chip this card gives
         a dark logo it disappears completely; on the indigo band it measures
         9.2:1, well clear of the 3:1 a graphic needs. If they ever send a
         dark-on-light file, switch this to 'dark' and the chip comes back. */
      logo: '/partners/runic-studios.png',
      logoInk: 'light',
      url: 'https://www.runicstudios.co.za/',
    },
  },
  /*
   * WE USED TO PRINT AND FIT THESE PANELS. WE DO NOT ANY MORE.
   *
   * This was "Branded Enclosure Prints, From R1,300" — we took the artwork,
   * had the panels printed, and mounted them. The margin never justified the
   * handling: chasing files, print turnaround, and carrying the risk when a
   * supplied logo came back pixelated at two metres wide.
   *
   * The option itself is worth keeping on the page, because organisers do
   * want it and some of them have a printer already. What changed is who
   * does the work. We give them the measurements, they produce the panels.
   *
   * So: no price, no deadline, no artwork arriving in our inbox. If anyone
   * reinstates a price here, the 10-day artwork clause has to come back into
   * src/data/terms.ts with it — it was removed when this changed.
   */
  {
    name: 'Your Own Branding',
    icon: 'print',
    price: 'No charge',
    blurb: 'Brand the outdoor enclosure yourself — we send the spec.',
    detail:
      'The outdoor enclosure takes printed panels, and a logo at that size turns the bay into the backdrop your guests photograph. We no longer print or fit the panels ourselves, but the option is open to you: ask us and we will send the panel dimensions and the velcro requirements, and your own printer can produce them to that spec. Outdoor enclosure only — the indoor setup has no printable panels.',
    /* The outdoor enclosure carrying the Sim2U logo panel. It still earns its
       place: a client sees their own logo in that position without anyone
       having to describe it, and it proves the panels really do fit.

       Add more examples by pasting Cloudinary names alongside it — the popup
       lays two or more out in a grid. Only shots that actually show printed
       panels; a photo of a plain enclosure under this heading teaches the
       reader the opposite of the point. */
    images: ['/addon-branded-prints.webp'],
  },
  /*
   * THE LIVE LEADERBOARD ADD-ON WAS REMOVED. SCORING ON THE BAY SCREEN WAS NOT.
   *
   * What went: a R2,000 standalone standings page guests followed on their own
   * phones, or shown on a second screen at the venue — three simultaneous
   * contests, each with its own board, built for the Medipost conference.
   *
   * What stays, in every booking at no extra cost: scores on the bay screen
   * itself. Closest-to-the-pin and longest drive are listed in
   * INCLUDED_IN_EVERY_PACKAGE above and run off the simulator software, and
   * the rest of the site still refers to the leaderboard in that sense. Do not
   * strip those mentions chasing this one — they describe a different thing.
   *
   * The dividing line, if it ever comes up again: on the bay screen is ours
   * and free; on a guest's phone or a second screen was the add-on, and is
   * gone.
   *
   * public/addon-leaderboard.webp went with it. That image was a capture of
   * the phone page, so it now shows something we do not offer. It is still in
   * public/ rather than deleted, because the 'leaderboard' icon and the file
   * would both need restoring together if this ever comes back.
   */
]

/**
 * Booking terms shown on the packages page and in the FAQ.
 *
 * These must not drift from src/data/terms.ts — that file carries the signed
 * agreement, and anything here that contradicts it is a promise the contract
 * does not back. Clause references are noted so the pairing is obvious.
 */

/** Clause 1. */
export const DEPOSIT = {
  percent: '50%',
  summary:
    'A 50% deposit, non-refundable, confirms your date the moment you accept the quote. The balance is due 48 hours before we set up.',
}

/**
 * Travel.
 *
 * ------------------------------------------------------------
 *  THE FREE 20km WAS REMOVED, AND THAT WAS THE REAL FIX
 * ------------------------------------------------------------
 * This used to read "first 20km free, then R5/km round trip". It lost money
 * on every booking, and not because R5 was too low.
 *
 * A 20km free radius is 40km of actual driving given away. Running a loaded
 * D-Max costs roughly R4.30–R4.60 a kilometre once diesel, tyres and
 * servicing are counted, so the radius was a silent R180 discount on every
 * job outside Somerset West — and almost all of them are, because the work is
 * at Newlands, Kirstenbosch, GrandWest and the CTICC.
 *
 * Worked through against real venues, raising the rate while keeping the
 * radius still came up short, because the discount grows with the rate. The
 * radius had to go.
 *
 * ------------------------------------------------------------
 *  WHY R6
 * ------------------------------------------------------------
 * SARS prescribes R4.95/km from 1 March 2026, and that is the number people
 * mean when they say "AA rates" — the AA does not publish a table. R4.95
 * assumes an empty car. We carry 300–500kg of enclosure, screen and kit, and
 * on the 3.0 the loaded cost is R5.04/km, above the SARS rate on its own.
 *
 * R6 clears running cost by about R1.50/km and holds until diesel reaches
 * roughly R46 a litre. It was R31–32 when this was set, so this rate should
 * not need revisiting for years. Fixed costs — insurance, licence,
 * depreciation — are deliberately NOT in here. At our event volume that would
 * mean charging R66/km. Those belong in the package prices, and already are.
 *
 * `typical` exists because the free radius was doing reassurance work, not
 * discount work: an organiser wants to know what to budget. A range answers
 * that without giving away 40km.
 */
export const TRAVEL_POLICY = {
  origin: 'Somerset West Country Club',
  rate: 'R6 / km',
  note: 'Charged on the round trip, measured from our base.',
  typical: 'R150 – R700',
  typicalNote: 'Most events across Cape Town and the Winelands.',
}

/**
 * Clause 5.2.
 *
 * There is deliberately no wind speed here. The agreement makes this a
 * judgement call on the day — "if wind gusts compromise the structural
 * stability of the enclosure" — so publishing a number (the old site said
 * 30 km/h) invents a threshold the contract does not contain, and cuts both
 * ways: it lets a client argue we should have set up at 29 km/h.
 */
export const WEATHER_POLICY = {
  maxWind: 'Our call',
  windNote: 'We suspend if gusts threaten the structure',
  rain: 'No-go',
  rainNote: 'Equipment is powered down and covered',
  refund: '70% refund',
  refundNote: 'If we cancel before dispatch. Once the build has started, the fee stands.',
}

/** Clause 5.1. */
export const CANCELLATION_POLICY = {
  notice: '7 days',
  early: 'Cancel more than 7 days out and your deposit is held against another date within six months.',
  late: 'Inside 7 days, the full booking fee is forfeited.',
}

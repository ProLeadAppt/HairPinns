import { BUSINESS_NAP } from "../config/businessConfig";

export interface LocationAeoBlock {
  question: string;
  answer: string;
}

const phone = BUSINESS_NAP.phone.display;
const street = BUSINESS_NAP.address.street;

export const LOCATION_AEO_BLOCKS: Record<string, LocationAeoBlock[]> = {
  "bangor-2234": [
    {
      question: "Where is the hair salon in Bangor?",
      answer:
        `Hair Pinns is Jena Pinn's appointment-only studio at ${street}, Bangor NSW 2234. You book one-on-one colour, blonding, smoothing and cuts, with street parking at the salon. Wednesday runs from 4pm to 9pm and Thursday from 9am to 9pm. Book online or call ${phone}.`,
    },
    {
      question: "Who does the hair at Hair Pinns in Bangor?",
      answer:
        `Jena Pinn works one-on-one. Hair Pinns is a single-chair studio, appointment only, for colour, blonding, smoothing and cuts. Check the live booking menu before you visit. Street parking is at ${street}. Call ${phone} if you want help choosing a service.`,
    },
  ],
  "menai-2234": [
    {
      question: "Where can I find a hairdresser near Menai?",
      answer:
        `Hair Pinns is Jena's appointment-only studio in Bangor, linked to Menai by Menai Road. Many clients allow about 5 minutes, then check live directions. The salon is at ${street}, with street parking. Colour, blonding, smoothing and cuts are one-on-one. Book online or call ${phone}.`,
    },
    {
      question: "Can Menai clients book an evening appointment?",
      answer:
        `Wednesday appointments run from 4pm to 9pm, and Thursday from 9am to 9pm. Hair Pinns is Jena's one-on-one studio at ${street} in Bangor, not a shopping-centre salon. Book a live time online or call ${phone} before you leave Menai.`,
    },
  ],
  "sutherland-2232": [
    {
      question: "Where is a hairdresser near Sutherland?",
      answer:
        `Hair Pinns is Jena's appointment-only studio in Bangor. From Sutherland the usual drive is north on Old Illawarra Road, often about 8 to 10 minutes, then check live directions. The salon is at ${street}, with street parking, for one-on-one colour, blonding, smoothing and cuts. Call ${phone}.`,
    },
    {
      question: "What should Sutherland clients book at Hair Pinns?",
      answer:
        `Jena works one-on-one on colour, blonding, smoothing and cuts. Open the booking page for the current menu, or call ${phone} if you want help choosing. Wednesday runs 4pm to 9pm and Thursday runs 9am to 9pm. The studio is at ${street} in Bangor.`,
    },
  ],
  "kirrawee-2232": [
    {
      question: "Where can Kirrawee clients find a hairdresser?",
      answer:
        `Hair Pinns is Jena's appointment-only studio at ${street} in Bangor. A common drive from Kirrawee is Oak Road or the Princes Highway onto Old Illawarra Road, then check live directions. Colour, foils, smoothing and cuts are one-on-one, with street parking at the salon. Call ${phone}.`,
    },
    {
      question: "Can I come after work from Kirrawee?",
      answer:
        `Wednesday is open 4pm to 9pm and Thursday is open 9am to 9pm. Book a live time online or call ${phone}. Hair Pinns is a one-on-one studio in Bangor, so Jena does the colour, foils, smoothing or cut herself. Street parking is at ${street}.`,
    },
  ],
  "cronulla-2230": [
    {
      question: "Why visit a Bangor salon from Cronulla?",
      answer:
        `Hair Pinns is a quiet appointment-only studio, away from the Cronulla beach-strip rush. The usual roads are the Kingsway and Old Illawarra Road. Check live directions, then park at ${street}. Jena does colour, blonding, smoothing and cuts one-on-one. Book online or call ${phone}.`,
    },
    {
      question: "Can a Cronulla visit still work on a weeknight?",
      answer:
        `Wednesday is open 4pm to 9pm and Thursday is open 9am to 9pm, when a live time is free. Sunday and Monday are closed. Hair Pinns is at ${street} in Bangor. Check the booking menu, or call ${phone} if you are unsure which service to choose.`,
    },
  ],
  "miranda-2228": [
    {
      question: "How is Hair Pinns different from a Miranda shopping-centre salon?",
      answer:
        `You book Jena one-on-one at ${street} in Bangor, with street parking at the studio. The usual route from Miranda is the Kingsway toward Old Illawarra Road, then check live directions. Colour, blonding, smoothing and cuts are appointment only. Call ${phone} if you want help choosing before you travel.`,
    },
    {
      question: "Which evenings suit a visit from Miranda?",
      answer:
        `Wednesday 4pm to 9pm and Thursday 9am to 9pm include evening times. Saturday is 8am to 2pm if you would rather come on the weekend. Hair Pinns is Jena's studio at ${street} in Bangor. Book a live time online or call ${phone}.`,
    },
  ],
  "illawong-2234": [
    {
      question: "How do I drive from Illawong to Hair Pinns?",
      answer:
        `Fowler Road and Menai Road are the usual local route, often about 8 to 10 minutes. Check live directions before you leave. Hair Pinns is at ${street} in Bangor, with street parking. Jena consults and works one-on-one. Book online or call ${phone}.`,
    },
    {
      question: "Can Illawong clients book after 5pm?",
      answer:
        `Wednesday is open until 9pm, and Thursday is open 9am to 9pm. Book online or call ${phone} to see the live times. Hair Pinns is Jena's appointment-only studio in Bangor, for one-on-one colour, smoothing and cuts rather than a rushed shopping-centre visit.`,
    },
  ],
  "engadine-2233": [
    {
      question: "How do I drive from Engadine to Hair Pinns?",
      answer:
        `Head north on the Princes Highway and Old Illawarra Road toward Bangor, then check live directions. The studio is at ${street}, with street parking. Hair Pinns is Jena's appointment-only salon for one-on-one colour, blonding, smoothing and cuts. Book online or call ${phone}.`,
    },
    {
      question: "Is there an evening option from Engadine?",
      answer:
        `Wednesday appointments run 4pm to 9pm and Thursday runs 9am to 9pm. Sunday and Monday are closed. Use the booking page for current services and times, or call ${phone}. Hair Pinns is at ${street} in Bangor, with street parking at the studio.`,
    },
  ],
  "caringbah-2229": [
    {
      question: "Which way do Caringbah clients drive to Bangor?",
      answer:
        `The Kingsway through Miranda, then Old Illawarra Road north, is a common route. Check live directions before you leave. Hair Pinns is Jena's appointment-only studio at ${street}, with street parking. Colour, foils, smoothing and cuts are booked one-on-one. Call ${phone}.`,
    },
    {
      question: "How do I book from Caringbah?",
      answer:
        `Book online for a live time, or call ${phone}. Wednesday evening runs to 9pm and Thursday is open 9am to 9pm. Jena does foils, colour, smoothing and cuts herself. Hair Pinns is a single-chair studio at ${street} in Bangor.`,
    },
  ],
  "gymea-2227": [
    {
      question: "How long should I allow from Gymea to Bangor?",
      answer:
        `The Kingsway or Princes Highway onto Old Illawarra Road is the usual route, often about 10 to 12 minutes. Check live directions on the day. Hair Pinns is at ${street}, with street parking. Jena works one-on-one on colour, blonding, smoothing and cuts. Call ${phone}.`,
    },
    {
      question: "Are Saturday and evening times available from Gymea?",
      answer:
        `Saturday is 8am to 2pm. Wednesday is 4pm to 9pm and Thursday is 9am to 9pm. Sunday and Monday are closed. Hair Pinns is Jena's appointment-only studio in Bangor. Book a live time online or call ${phone} before you leave Gymea.`,
    },
  ],
  "como-2226": [
    {
      question: "How do Como clients usually drive to Bangor?",
      answer:
        `A common drive is toward the Princes Highway, then north on Old Illawarra Road. Check live directions on the day. Como station is on the Illawarra line, but the salon is in Bangor at ${street}, with street parking. Book on Fresha or call ${phone}.`,
    },
    {
      question: "Who does the appointment if I come from Como?",
      answer:
        `Jena does. Hair Pinns is a one-on-one studio for colour, blonding, smoothing and cuts. The studio is at ${street} in Bangor, with street parking. Book online or call ${phone}. Check live directions from Como before you leave.`,
    },
  ],
  "jannali-2226": [
    {
      question: "Which road do Jannali clients often take to Bangor?",
      answer:
        `North through Sutherland, then Old Illawarra Road. Check live directions before you leave. Jannali station is on the Illawarra line, and most shops sit along Box Road. The salon is Jena's studio at ${street} in Bangor, with street parking. Call ${phone}.`,
    },
    {
      question: "Can I book an evening visit from Jannali?",
      answer:
        `Wednesday is open 4pm to 9pm and Thursday is open 9am to 9pm. Book a live time on Fresha or call ${phone}. Hair Pinns is appointment only, one-on-one with Jena, at ${street} in Bangor. Check live directions from Jannali on the day.`,
    },
  ],
  "oyster-bay-2225": [
    {
      question: "Does Oyster Bay have its own train station?",
      answer:
        `No. Oyster Bay is on the Georges River without a station in the suburb. Plan a car trip and check live directions to ${street} in Bangor. Hair Pinns is Jena's appointment-only studio, with street parking. Book online or call ${phone}.`,
    },
    {
      question: "How do people drive from Oyster Bay toward Bangor?",
      answer:
        `Roads connect Oyster Bay to the Princes Highway at Kareela and to Sutherland. Old Illawarra Road is then a common way north into Bangor. Check live directions. Hair Pinns is at ${street}. Jena does colour, blonding, smoothing and cuts one-on-one. Call ${phone}.`,
    },
  ],
  "kareela-2232": [
    {
      question: "What landmark in Kareela can I use for directions?",
      answer:
        `Kareela Golf Club is at 1 Bates Drive. The salon is not at the club. It is at ${street} in Bangor. A common drive is through Sutherland onto Old Illawarra Road. Check live directions. Hair Pinns is Jena's one-on-one studio, with street parking. Call ${phone}.`,
    },
    {
      question: "Are there evening hours for a Kareela visit?",
      answer:
        `Wednesday runs 4pm to 9pm and Thursday runs 9am to 9pm. Book on Fresha or call ${phone}. Hair Pinns is appointment only at ${street} in Bangor. Check live directions from Kareela before you leave, then use the street parking at the studio.`,
    },
  ],
  "sylvania-2224": [
    {
      question: "Where does Sylvania meet the main highway?",
      answer:
        `Tom Uglys Bridge carries the Princes Highway between Sylvania and Blakehurst. The salon is in Bangor, not on the bridge. A common drive continues west along the highway, then north on Old Illawarra Road. Check live directions to ${street}. Call ${phone}.`,
    },
    {
      question: "Who does colour for clients coming from Sylvania?",
      answer:
        `Jena does colour, blonding, smoothing and cuts herself. Book a live time on Fresha or call ${phone}. Hair Pinns is the appointment-only studio at ${street} in Bangor, with street parking. Check live directions from Sylvania before you leave.`,
    },
  ],
  "padstow-2211": [
    {
      question: "How do Padstow clients cross into the Shire?",
      answer:
        `Alfords Point Bridge carries Alfords Point Road over the Georges River between Padstow Heights and Alfords Point. Padstow station is on the T8 line, then the rest of the trip is by road. Check live directions to ${street} in Bangor. Call ${phone}.`,
    },
    {
      question: "Is the Padstow visit still one-on-one with Jena?",
      answer:
        `Yes. Hair Pinns is a single-chair studio in Bangor at ${street}, with street parking. Book on Fresha or call ${phone} before you make the trip. Wednesday is open until 9pm and Thursday is open 9am to 9pm. Check live directions from Padstow.`,
    },
  ],
  "barden-ridge-2234": [
    {
      question: "Is Barden Ridge next to the Bangor studio?",
      answer:
        `Yes. Barden Ridge shares a border with Bangor. New Illawarra Road runs through the suburb, and the Bangor Bypass links the area toward Sutherland. Check live directions to ${street}. Hair Pinns is Jena's appointment-only studio, with street parking. Call ${phone}.`,
    },
    {
      question: "What should Barden Ridge clients book?",
      answer:
        `Colour, blonding, smoothing and cuts with Jena, one client at a time. Use Fresha for a live time or call ${phone}. Hair Pinns is at ${street} in Bangor. Wednesday runs 4pm to 9pm and Thursday runs 9am to 9pm. Check live directions on the day.`,
    },
  ],
  "alfords-point-2234": [
    {
      question: "What does Alfords Point Bridge connect?",
      answer:
        `It carries Alfords Point Road over the Georges River between Padstow Heights and Alfords Point. The salon is further on, at ${street} in Bangor. Local roads through Illawong and Menai are a common way toward the studio. Check live directions. Call ${phone}.`,
    },
    {
      question: "How do I book from Alfords Point?",
      answer:
        `Book on Fresha or call ${phone}. Wednesday is open until 9pm and Thursday is open 9am to 9pm. Hair Pinns is Jena's appointment-only studio at ${street}, with street parking. Check live directions from Alfords Point before you leave.`,
    },
  ],
};

export const getLocationAeoBlocks = (slug: string): LocationAeoBlock[] =>
  LOCATION_AEO_BLOCKS[slug] ?? [];

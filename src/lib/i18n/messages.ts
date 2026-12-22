export const LOCALES = ['en', 'fr', 'sw'] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_NAME: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  sw: 'Kiswahili',
};

/** Only the public tracking page is translated. */
const en = {
  title: 'Your delivery from {sender}',
  hello: 'Hello {name}',
  arrives: 'Arrives around {time}',
  scheduled: 'Planned for {time}',
  delivered: 'Delivered at {time}',
  received_by: 'Received by {name}',
  pay_cash: 'Have {amount} ready in cash for the rider.',
  rider: 'Your rider',
  call: 'Call',
  progress: 'Progress',
  rate_title: 'How was your delivery?',
  rate_send: 'Send',
  rate_thanks: 'Thank you for telling us.',
  rate_comment: 'Anything to add?',
  help: 'Need help? Call {phone}',
  not_found: 'We cannot find a delivery with this code.',
  try_code: 'Check the code in your message. It looks like HW-ABCD-1234.',
  last_seen: 'Rider seen {time}',
  'status.quoted': 'Not booked yet',
  'status.pending_payment': 'Waiting for the shop to pay',
  'status.confirmed': 'Booked',
  'status.searching': 'We are finding a rider',
  'status.assigned': 'A rider is on the way to the shop',
  'status.arrived_pickup': 'The rider is at the shop',
  'status.picked_up': 'The rider has your parcel',
  'status.in_transit': 'Your parcel is on the way',
  'status.arrived_dropoff': 'The rider is at your door',
  'status.delivered': 'Delivered',
  'status.failed_attempt': 'We could not hand over your parcel',
  'status.returning': 'Your parcel is going back to the shop',
  'status.returned': 'Your parcel is back at the shop',
  'status.cancelled': 'This delivery was cancelled',
  'tag.on_time': 'On time',
  'tag.polite': 'Polite',
  'tag.careful': 'Careful with the parcel',
  'tag.late': 'Late',
  'tag.rude': 'Rude',
  'tag.damaged': 'Damaged parcel',
  'tag.hard_to_reach': 'Hard to reach',
} as const;

export type MessageKey = keyof typeof en;
type Messages = Record<MessageKey, string>;

const fr: Messages = {
  title: 'Votre livraison de {sender}',
  hello: 'Bonjour {name}',
  arrives: 'Arrive vers {time}',
  scheduled: 'Prévue pour {time}',
  delivered: 'Livrée à {time}',
  received_by: 'Reçue par {name}',
  pay_cash: 'Préparez {amount} en espèces pour le livreur.',
  rider: 'Votre livreur',
  call: 'Appeler',
  progress: 'Suivi',
  rate_title: 'Comment était votre livraison ?',
  rate_send: 'Envoyer',
  rate_thanks: 'Merci pour votre avis.',
  rate_comment: 'Autre chose à ajouter ?',
  help: "Besoin d'aide ? Appelez le {phone}",
  not_found: 'Aucune livraison ne correspond à ce code.',
  try_code: 'Vérifiez le code dans votre message. Il ressemble à HW-ABCD-1234.',
  last_seen: 'Livreur vu {time}',
  'status.quoted': 'Pas encore réservée',
  'status.pending_payment': 'En attente du paiement de la boutique',
  'status.confirmed': 'Réservée',
  'status.searching': 'Nous cherchons un livreur',
  'status.assigned': 'Un livreur est en route vers la boutique',
  'status.arrived_pickup': 'Le livreur est à la boutique',
  'status.picked_up': 'Le livreur a votre colis',
  'status.in_transit': 'Votre colis est en route',
  'status.arrived_dropoff': 'Le livreur est devant chez vous',
  'status.delivered': 'Livrée',
  'status.failed_attempt': "Nous n'avons pas pu remettre votre colis",
  'status.returning': 'Votre colis retourne à la boutique',
  'status.returned': 'Votre colis est de retour à la boutique',
  'status.cancelled': 'Cette livraison a été annulée',
  'tag.on_time': "À l'heure",
  'tag.polite': 'Poli',
  'tag.careful': 'Soigneux avec le colis',
  'tag.late': 'En retard',
  'tag.rude': 'Impoli',
  'tag.damaged': 'Colis abîmé',
  'tag.hard_to_reach': 'Difficile à joindre',
};

const sw: Messages = {
  title: 'Mzigo wako kutoka {sender}',
  hello: 'Habari {name}',
  arrives: 'Utafika karibu saa {time}',
  scheduled: 'Umepangwa {time}',
  delivered: 'Umefikishwa saa {time}',
  received_by: 'Umepokelewa na {name}',
  pay_cash: 'Tafadhali andaa {amount} taslimu kwa dereva.',
  rider: 'Dereva wako',
  call: 'Piga simu',
  progress: 'Maendeleo',
  rate_title: 'Huduma ilikuwaje?',
  rate_send: 'Tuma',
  rate_thanks: 'Asante kwa maoni yako.',
  rate_comment: 'Una la kuongeza?',
  help: 'Unahitaji msaada? Piga {phone}',
  not_found: 'Hatuoni mzigo wenye namba hii.',
  try_code: 'Angalia namba kwenye ujumbe wako. Inafanana na HW-ABCD-1234.',
  last_seen: 'Dereva alionekana {time}',
  'status.quoted': 'Bado haijawekwa',
  'status.pending_payment': 'Tunasubiri malipo ya duka',
  'status.confirmed': 'Imewekwa',
  'status.searching': 'Tunatafuta dereva',
  'status.assigned': 'Dereva anaelekea dukani',
  'status.arrived_pickup': 'Dereva yuko dukani',
  'status.picked_up': 'Dereva ana mzigo wako',
  'status.in_transit': 'Mzigo wako uko njiani',
  'status.arrived_dropoff': 'Dereva yuko mlangoni',
  'status.delivered': 'Umefikishwa',
  'status.failed_attempt': 'Hatukuweza kukabidhi mzigo wako',
  'status.returning': 'Mzigo wako unarudishwa dukani',
  'status.returned': 'Mzigo wako umerudi dukani',
  'status.cancelled': 'Huduma hii imeghairiwa',
  'tag.on_time': 'Kwa wakati',
  'tag.polite': 'Mpole',
  'tag.careful': 'Makini na mzigo',
  'tag.late': 'Alichelewa',
  'tag.rude': 'Hana adabu',
  'tag.damaged': 'Mzigo uliharibika',
  'tag.hard_to_reach': 'Vigumu kumpata',
};

const ALL: Record<Locale, Messages> = { en, fr, sw };

export function translator(locale: Locale) {
  return (key: MessageKey, values: Record<string, string> = {}): string =>
    ALL[locale][key].replace(/\{(\w+)\}/g, (all, name: string) => values[name] ?? all);
}
export type Translate = ReturnType<typeof translator>;

/** The first language of the browser that we have. */
export function pickLocale(chosen: string | undefined, header: string | null): Locale {
  if (LOCALES.includes(chosen as Locale)) return chosen as Locale;
  const wanted = (header ?? '')
    .split(',')
    .map((part) => {
      const [tag = '', q] = part.trim().split(';q=');
      return { language: tag.toLowerCase().split('-')[0]!, q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  return (wanted.find((w) => LOCALES.includes(w.language as Locale))?.language as Locale) ?? 'en';
}

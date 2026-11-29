const offers = {
  basis: {
    title: 'Basisangebot', duration: '4 Wochen',
    description: 'Der Gutschein umfasst alle 16 Einheiten des Vier-Wochen-Programms.',
    status: 'Gutschein erhältlich', price: '430 €',
    disclosure: 'Den Gutschein kaufst du ohne Termin. Den Trainingsstart vereinbarst du mit Daniel.',
    text: 'Ich interessiere mich für THE FIRE – Basisangebot (4 Wochen) für 430 €. In Woche eins trainiere ich viermal mit Daniel, danach zwölfmal selbstständig mit meinem Blueprint.'
  },
  bundle: {
    title: '4×4-Bundle', duration: '4 Blöcke à 4 Wochen',
    description: 'Vier Trainingsblöcke mit einem Progressionsgespräch nach jedem Block.',
    status: 'Auf Anfrage', price: 'Ab 1.600 €',
    disclosure: 'Besprich das Bundle und den Trainingsstart mit Daniel im Erstgespräch.',
    text: 'Ich interessiere mich für das THE FIRE 4×4-Bundle ab 1.600 €. Ich möchte die vier Trainingsblöcke und die Progression mit Daniel besprechen. Unverbindliches Interesse – keine Buchung.'
  }
};
const days = [
  { title: 'Brust & Core', description: 'Dein erster Schwerpunkt im Mikrozyklus. Die konkreten Übungen legt Daniel fest; sie sind hier noch nicht dargestellt.' },
  { title: 'Rücken & Core', description: 'Der zweite Trainingstag schließt direkt an Tag 1 an. Die konkreten Übungen legt Daniel fest; sie sind hier noch nicht dargestellt.' },
  { title: 'Beine & Core', description: 'Am dritten aufeinanderfolgenden Trainingstag liegt der Schwerpunkt auf Beinen und Core. Die konkreten Übungen legt Daniel fest.' },
  { title: 'Schultern & Core', description: 'Der vierte aufeinanderfolgende Trainingstag schließt den Trainingsblock ab. Danach folgen drei Pausentage. Die konkreten Übungen legt Daniel fest.' },
  { title: 'Pause · Tag 1 von 3', description: 'Der erste Pausentag nach vier aufeinanderfolgenden Trainingstagen. Heute steht keine Trainingseinheit im THE FIRE Mikrozyklus an.' },
  { title: 'Pause · Tag 2 von 3', description: 'Der zweite Pausentag gehört fest zum Wochenrhythmus. Heute steht keine Trainingseinheit im THE FIRE Mikrozyklus an.' },
  { title: 'Pause · Tag 3 von 3', description: 'Der dritte Pausentag schließt den Mikrozyklus ab. Danach beginnt die nächste Woche wieder mit Brust & Core.' }
];
let selectedOffer = 'basis';
const dialog = document.querySelector('#selection-dialog');
const feedback = document.querySelector('#copy-feedback');

function selectOffer(key) {
  if (!offers[key]) return;
  selectedOffer = key;
  const offer = offers[key];
  for (const [id, value] of Object.entries({
    'summary-title': offer.title, 'summary-description': offer.description,
    'summary-duration': offer.duration, 'summary-status': offer.status,
    'summary-price': offer.price, 'summary-disclosure': offer.disclosure
  })) document.getElementById(id).textContent = value;
  document.querySelectorAll('input[name="package"]').forEach(input => {
    input.checked = input.value === key;
    input.closest('.package').classList.toggle('selected', input.checked);
  });
  document.querySelector('#voucher-checkout').hidden = key !== 'basis';
  document.querySelector('#timeline-basis').textContent = key === 'basis' ? 'Deine Auswahl: Basis' : 'Einstieg für beide Varianten';
  document.querySelector('#timeline-bundle').textContent = key === 'bundle' ? 'Deine Auswahl: Bundle' : '4×4-Bundle';
  document.querySelector('#timeline-bundle').closest('li').classList.toggle('selected', key === 'bundle');
}

document.querySelectorAll('input[name="package"]').forEach(input => input.addEventListener('change', () => selectOffer(input.value)));

document.querySelectorAll('[data-day]').forEach(button => button.addEventListener('click', () => {
  const index = Number(button.dataset.day);
  const day = days[index];
  document.querySelectorAll('[data-day]').forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  document.querySelector('#day-number').textContent = String(index + 1).padStart(2, '0');
  document.querySelector('#day-type').textContent = `${index < 4 ? 'TRAINING' : 'ERHOLUNG'} / TAG ${index + 1} VON 7`;
  document.querySelector('#day-title').textContent = day.title;
  document.querySelector('#day-description').textContent = day.description;
}));

document.querySelector('#review-selection').addEventListener('click', () => {
  document.querySelector('#selection-text').value = offers[selectedOffer].text;
  feedback.textContent = 'Es wird nichts versendet und nichts gebucht.';
  feedback.classList.remove('success');
  dialog.showModal();
});
document.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#back-selection').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
document.querySelector('#copy-selection').addEventListener('click', async () => {
  const field = document.querySelector('#selection-text');
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(field.value);
    feedback.textContent = 'Kopiert. Du kannst die Auswahl jetzt in dein Gespräch mitnehmen.';
    feedback.classList.add('success');
  } catch {
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);
    feedback.textContent = 'Bitte den markierten Text mit der Kopierfunktion deines Geräts kopieren.';
  }
});

selectOffer(document.querySelector('input[name="package"]:checked').value);

// What the shop sells (carried over from the cloud build's price list). Only the PDF exists today.
export const PRODUCTS = [
  { id: 'pdf', name: 'Storybook PDF', price: 299, ready: true, what: 'The cover and all ten illustrated pages as a PDF to read on a phone or print at home.' },
  { id: 'keepsake', name: 'Illustrated keepsake', price: 699, ready: false, what: 'Six extra pages, a print-ready file for a hardcover, and a hand-checked translation.' },
  { id: 'narrated', name: 'Narrated storybook', price: 999, ready: false, what: 'The keepsake plus an audio reading of every page in your chosen language.' },
  { id: 'birthday', name: 'Animated birthday story', price: 1999, ready: false, what: 'A two-minute animated film of the story, ending with a birthday wish for your child.' },
];

export const formatRupees = (n) => '₹' + n.toLocaleString('en-IN');

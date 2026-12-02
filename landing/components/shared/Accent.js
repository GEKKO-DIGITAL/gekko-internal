/**
 * Renders a title where text between *asterisks* becomes an accent word group
 * (styled in the serif accent font). Plain text is returned as-is.
 * @param {{ text: string }} props
 */
export default function Accent({ text }) {
  return text
    .split("*")
    .map((part, i) => (i % 2 === 1 ? <em key={i}>{part}</em> : part));
}

import { Armchair, Hand, PersonStanding, Stethoscope } from 'lucide-react';
import { content } from '../content';
import { Card, IconCircle } from '../components/ui';
import './Step4Safety.css';

const ICONS = {
  form: <PersonStanding />,
  stop: <Hand />,
  rest: <Armchair />,
  doctor: <Stethoscope />,
} as const;

/** Step 4: four short safety points, each with its own icon. */
export function Step4Safety() {
  return (
    <Card tone="accent">
      <ul className="safety-list">
        {content.step4.items.map((item) => (
          <li key={item.icon} className="safety-item">
            <IconCircle tone="soft">{ICONS[item.icon]}</IconCircle>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

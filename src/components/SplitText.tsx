import { motion } from 'framer-motion';
import { ARCHITECTURAL_EASE } from '../data/siteData';

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'h3' | 'p';
}

/** Titre révélé mot à mot : chaque mot monte depuis un masque. */
export function SplitText({ text, className = '', delay = 0, as = 'h2' }: SplitTextProps) {
  const Tag = as as 'h2';
  const words = text.split(' ');

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, i) => (
        // L'observation se fait sur le masque (visible), pas sur le mot translaté (clippé)
        <motion.span
          key={`${word}-${i}`}
          aria-hidden="true"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
          className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]"
        >
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: '115%' },
              show: {
                y: 0,
                transition: { duration: 0.95, delay: delay + i * 0.08, ease: ARCHITECTURAL_EASE },
              },
            }}
          >
            {word}
          </motion.span>
          {i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </Tag>
  );
}

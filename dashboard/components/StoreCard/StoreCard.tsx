import type { Lead } from '../LeadMap';
import StoreCardHeader from './StoreCardHeader';
import StoreCardRating from './StoreCardRating';
import TalkingPoints from './TalkingPoints';
import StoreCardActions from './StoreCardActions';
import StoreCardFooter from './StoreCardFooter';

type StoreCardProps = {
  lead: Lead;
  onClose?: () => void;
};

// Popup card for one lead, assembled from its sections.
export default function StoreCard({ lead, onClose }: StoreCardProps) {
  return (
    <div className="w-[300px] p-5 bg-white font-sans text-neutral-900">
      <StoreCardHeader lead={lead} onClose={onClose} />
      <StoreCardRating lead={lead} />
      <TalkingPoints lead={lead} />
      <StoreCardActions lead={lead} />
      <StoreCardFooter lead={lead} />
    </div>
  );
}

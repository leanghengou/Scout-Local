import type { Lead, LeadStatus } from '../LeadMap/types';
import StoreCardHeader from './StoreCardHeader';
import StoreCardRating from './StoreCardRating';
import StoreCardStatus from './StoreCardStatus';
import TalkingPoints from './TalkingPoints';
import StoreCardActions from './StoreCardActions';
import StoreCardFooter from './StoreCardFooter';

type StoreCardProps = {
  lead: Lead;
  onClose?: () => void;
  onCalled: (businessId: string, status: LeadStatus) => void;
};

// Popup card for one lead, assembled from its sections.
export default function StoreCard({ lead, onClose, onCalled }: StoreCardProps) {
  return (
    <div className="w-[300px] p-5 bg-white font-sans text-neutral-900">
      <StoreCardHeader lead={lead} onClose={onClose} />
      <StoreCardRating lead={lead} />
      <StoreCardStatus lead={lead} />
      <TalkingPoints lead={lead} />
      <StoreCardActions lead={lead} onCalled={onCalled} />
      <StoreCardFooter lead={lead} />
    </div>
  );
}

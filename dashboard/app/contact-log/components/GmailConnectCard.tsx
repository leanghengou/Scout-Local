import { CONTACT_LOG_TEXT } from '../constants';
import {connectGmail} from '../../action/connectGmailMessage'

// Shown above the compose bar. Static for now: the Connect button isn't wired to Google yet.
export default function GmailConnectCard() {

  const handleConnect = async ()=>{
    try{
      window.location.href= await connectGmail()
    }catch(err){
      console.error(err)
    }
  }
  return (
    <div className="mx-6 my-4 flex items-center justify-between gap-4 rounded-xl border border-dashed border-[#1f7a72]/30 bg-[#F4F9F8] px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-sm font-semibold text-neutral-700">
          G
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-neutral-900">{CONTACT_LOG_TEXT.gmailTitle}</p>
          <p className="text-[11px] text-neutral-500">{CONTACT_LOG_TEXT.gmailDescription}</p>
        </div>
      </div>
      <button
      onClick={handleConnect}
        type="button"
        className="h-8 shrink-0 rounded-lg bg-[#111] px-3 text-xs font-medium text-white hover:bg-neutral-800"
      >
        {CONTACT_LOG_TEXT.gmailButton}
      </button>
    </div>
  );
}

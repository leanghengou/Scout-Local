'use client';

import { createPortal } from 'react-dom';
import type { ScanRequest } from '@/app/action/scanMarket';
import './custom.css';
import { buildScanRequests } from './functions/buildScanRequests';
import { footerTextFor } from './functions/footerText';
import { useDialogClose } from './functions/useDialogClose';
import { useKeywordPicker } from './functions/useKeywordPicker';
import { useMarketIndustries } from './functions/useMarketIndustries';
import { useScanRunner } from './functions/useScanRunner';
import PopupFooter from './PopupFooter';
import PopupHeader from './PopupHeader';
import SearchBar from './SearchBar';
import IndustryList from './IndustryList';
import KeywordPanel from './KeywordPanel';

type MarketSearchPopupProps = {
  // Called after the exit animation finishes. The parent unmounts the popup here.
  onClose: () => void;
  cityId: number | null;
  cityName: string;
  // Runs the scans. Resolves when they are done; rejects with a message to show the user.
  onSearch: (requests: ScanRequest[]) => Promise<void>;
};

// "Add a market" popup: industries on the left, keywords on the right, Search at the bottom.
// Mount it only while open, so each opening starts with a fresh selection.
export default function MarketSearchPopup({ onClose, cityId, cityName, onSearch }: MarketSearchPopupProps) {
  const { industries, loading, error: industriesError } = useMarketIndustries();
  const { closing, requestClose, handleAnimationEnd } = useDialogClose(onClose);
  const picker = useKeywordPicker(industries);
  const scan = useScanRunner(onSearch, requestClose);

  const canSearch = picker.selected.length > 0 && cityId !== null && !scan.searching;
  const footerText = footerTextFor({
    searchError: scan.searchError,
    searching: scan.searching,
    selectedCount: picker.selected.length,
    cityId,
    cityName,
    total: picker.total,
  });

  function handleSearch() {
    if (!canSearch || cityId === null) return;
    scan.run(buildScanRequests(picker.selected, cityId, picker.perKeyword));
  }

  const dataState = closing ? 'closing' : 'open';

  return createPortal(
    <div
      className="market-search-backdrop fixed inset-0 z-[1000] flex items-center justify-center bg-neutral-900/40 p-4"
      data-state={dataState}
      onAnimationEnd={handleAnimationEnd}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="market-search-title"
        className="market-search-dialog flex max-h-[90vh] w-full min-w-0 max-w-[760px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:h-[560px]"
        data-state={dataState}
      >
        <PopupHeader onClose={requestClose} />

        <SearchBar query={picker.query} onQueryChange={picker.setQuery} cityName={cityName} />

        <div className="mt-4 flex min-h-0 flex-1 flex-col border-t border-neutral-200 sm:flex-row">
          <IndustryList
            industries={picker.visibleIndustries}
            loading={loading}
            error={industriesError}
            activeIndustryId={picker.activeIndustryId}
            countByIndustry={picker.counts}
            onSelect={picker.setActiveIndustryId}
          />
          <KeywordPanel
            activeIndustry={picker.activeIndustry}
            selected={picker.selected}
            perKeyword={picker.perKeyword}
            onPerKeywordChange={picker.setPerKeyword}
            onToggleKeyword={picker.toggleKeyword}
            onRemoveKeyword={picker.removeKeyword}
            onClear={picker.clearKeywords}
          />
        </div>

        <PopupFooter
          text={footerText}
          isError={scan.searchError !== null}
          canSearch={canSearch}
          searching={scan.searching}
          onCancel={requestClose}
          onSearch={handleSearch}
        />
      </div>
    </div>,
    document.body,
  );
}

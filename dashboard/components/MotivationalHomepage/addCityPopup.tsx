import { Command } from 'cmdk'
import { useState, useEffect } from 'react'
import { googleSearch, googleCityAdd, type CitySuggestion } from '@/app/action/googleSearch'

const CommandMenu = () => {
  const [search, setSearch] = useState('')
  const [pages, setPages] = useState([])
  const [citiesData, setCitiesData] = useState<CitySuggestion[]>([])

  useEffect(() => {
    if (!search.trim()) {
      setCitiesData([])
      return
    }
    googleSearch(search).then(setCitiesData).catch((err) => {
      console.error(err)
      setCitiesData([])
    })
  }, [search])

  console.log(citiesData, 'pagessss')

  return (
    <Command
      className="flex min-h-0 flex-1 flex-col"
      onKeyDown={(e) => {
        if (e.key === 'Escape' || (e.key === 'Backspace' && !search)) {
          e.preventDefault()
          setPages((pages) => pages.slice(0, -1))
        }
      }}
    >
      <div className="relative p-4">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          className="pointer-events-none absolute left-7 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <Command.Input
          value={search}
          onValueChange={setSearch}
          placeholder="Search for a city"
          className="h-11 w-full rounded-xl border border-[#2B9C9A] bg-white pl-10 pr-10 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:ring-2 focus:ring-[#2B9C9A]/20"
        />
        <kbd className="absolute right-7 top-1/2 -translate-y-1/2 rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[11px] text-neutral-500">
          ↵
        </kbd>
      </div>

      {search.trim() ? (
        <>
          <p className="px-5 pb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">Results</p>
          <Command.List className="min-h-0 flex-1 overflow-auto px-2 pb-2">
            <Command.Empty className="px-3 py-6 text-center text-sm text-neutral-500">
              No city found for "{search}".
            </Command.Empty>
            {citiesData.map((item) => (
              <Command.Item
                key={item.placePrediction.placeId}
                value={`${item.placePrediction.text.text} ${item.placePrediction.placeId}`}
                onSelect={() => googleCityAdd(item.placePrediction.placeId)}
                className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-neutral-900 data-[selected=true]:bg-[#EAF6F5]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">
                    {item.placePrediction.structuredFormat?.mainText?.text ?? item.placePrediction.text.text}
                  </span>
                  <span className="block truncate text-xs text-neutral-500">
                    {item.placePrediction.structuredFormat?.secondaryText?.text}
                  </span>
                </span>
              </Command.Item>
            ))}
          </Command.List>
        </>
      ) : (
        <div className="px-6 py-12 text-center">
          <p className="text-[15px] font-semibold text-neutral-900">Grow your network</p>
          <p className="mt-1 text-sm text-neutral-500">
            Type a city above to add it and start finding new leads there.
          </p>
        </div>
      )}
    </Command>
  )
}

export default CommandMenu

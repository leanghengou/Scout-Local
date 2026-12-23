

import { Command } from 'cmdk'
import { useRef, useState, useEffect } from 'react' 
import { getCities , City} from '@/app/action/getCities'
import { googleSearch } from '@/app/action/googleSearch'

const CommandMenu = () => {
  const ref = useRef(null)
const [open, setOpen] = useState(false)
const [search, setSearch] = useState('')
const [pages, setPages] = useState([])
const page = pages[pages.length - 1]
const [citiesData, setCitiesData] = useState<City[]>([])

useEffect(()=>{
    // getCities().then(setCitiesData).catch(console.error)
    googleSearch(search).then(setCitiesData)
},[search])

            console.log(citiesData, "pagessss")
return (
  <Command
    onKeyDown={(e) => {


      if (e.key === 'Escape' || (e.key === 'Backspace' && !search)) {
        e.preventDefault()
        setPages((pages) => pages.slice(0, -1))
      }


    }}
  >
    <Command.Input value={search} onValueChange={setSearch} />
    <Command.List>
    {citiesData.map(item=>{
        return   <Command.Item>{item.placePrediction.text.text}</Command.Item>
    })}


    </Command.List>
  </Command>
)
}

export default CommandMenu;
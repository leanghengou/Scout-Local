import { Router } from 'express';
const router = Router();
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseAdmin } from '../lib/supabase.js';
router.get('/api/cities/search', requireAuth ,async (req, res) => {
    const q = req.query.q
    const response = await fetch("https://places.googleapis.com/v1/places:autocomplete",{


        method: "POST",
        headers:{
            "Content-Type": "application/json",
            'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY,
        },
        body:JSON.stringify({
            
        input: q,
        includedPrimaryTypes: ['locality']
        })
    })

    const data = await response.json();
    if(!response.ok){
        console.error('autocomplete failed:', data.error?.message);
    return res.status(502).json({ error: 'City search failed' });
    }

     res.json({ suggestions: data.suggestions });

});



router.post('/api/cities/save', requireAuth,async (req, res) => {
    
const {placeId} = req.body
const userId = req.user.id
// const {addressData} = req.body
if(!placeId){
   return res.status(400).json({ error: 'No place ID' });
}
 const response = await fetch(`https://places.googleapis.com/v1/places/${placeId}`,{

        method: "GET",
        headers:{
            "Content-Type": "application/json",
            'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY,
         "X-Goog-FieldMask": "location,viewport,id,displayName,addressComponents" 
        },
    })


if (!response.ok) {
  console.error('place details failed:', data.error?.message);
  return res.status(502).json({ error: 'Could not load city' });
}


const data = await response.json()
const cityComponent = data.addressComponents ?? []
const region = cityComponent.find(re=>re.types.includes("administrative_area_level_1"))?.shortText
const country_code = cityComponent.find(c=> c.types.includes("country"))?.shortText

const { data: savedCity, error: cityError } = await supabaseAdmin
  .from('cities')
  .upsert(
    {
      name: data.displayName.text,
      lat: data.location.latitude,
      lng: data.location.longitude,
      region,
      country_code,
      google_place_id: placeId,
    },
    { onConflict: 'google_place_id' }
  )
  .select()
  .single();

if (cityError) {
  console.log(cityError, "Can't update Supabase city SQL");
  return res.status(500).json({ error: 'Could not save city' });
}

const { data: addUserCity, error: UserCityError } = await supabaseAdmin
  .from('user_cities')
  .upsert(
    {
      user_id:userId,
      city_id: savedCity.id
    },
    { onConflict: 'user_id,city_id', ignoreDuplicates:true }
  )
  .select()
.maybeSingle();


  if (UserCityError) {
  console.log(UserCityError, "Can't update Supabase add userCity SQL");
  return res.status(500).json({ error: 'Could not save userCity' });
}

res.status(201).json({city:savedCity})

});



export default router;

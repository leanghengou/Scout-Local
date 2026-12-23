import { Router } from 'express';
const router = Router();
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser, supabaseAdmin } from '../lib/supabase.js';

router.get('/api/cities/search', async (req, res) => {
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



router.post('/api/cities/save', async (req, res) => {
    
const {placeId} = req.body
if(!placeId){
   return res.status(400).json({ error: 'No place ID' });
}
 const response = await fetch(`https://places.googleapis.com/v1/places/${placeId}`,{

        method: "GET",
        headers:{
            "Content-Type": "application/json",
            'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY,
         "X-Goog-FieldMask": "location,viewport" 
        },
    })

 const { error: cityError } = await supabaseAdmin.from('cities').upsert(
      { user_id: req.user.id },
      { onConflict: 'user_id,city_id,industry_id', ignoreDuplicates: true },
    );
    if (cityError) throw new HttpError(500, 'Could not add city');


const data = await response.json()


res.json(data)

});



export default router;

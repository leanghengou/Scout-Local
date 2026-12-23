import { apiFetch } from "../../lib/api";
export type CitySuggestion = {
  placePrediction: {
    placeId: string;
    text: { text: string };
    structuredFormat?: {
      mainText: { text: string };
      secondaryText?: { text: string };
    };
  };
};
export async function googleSearch(q:any) {
  const response = await apiFetch(`/api/cities/search?q=${encodeURIComponent(q)}`, {
    method: "GET",
  });
    if (!response.ok) throw new Error("Could not search cities");
  return (await response.json()).suggestions ?? [];
}



export async function googleCityAdd(placeId:string) {
  const response = await apiFetch(`/api/cities/save`, {
    method: "POST",
      headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ placeId }),
  }


);
    if (!response.ok) throw new Error("Could not save cities");
    const data = await response.json()
return data.city;
}

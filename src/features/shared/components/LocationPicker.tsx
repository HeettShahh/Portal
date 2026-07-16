/// <reference types="vite/client" />
import { useState, useEffect } from "react";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from "use-places-autocomplete";
import { 
  Combobox, 
  ComboboxInput, 
  ComboboxPopover, 
  ComboboxList, 
  ComboboxOption 
} from "@reach/combobox";
import "@reach/combobox/styles.css"; 
import { Loader2, MapPin, Search } from "lucide-react";
import { Button } from "../../../components/ui/button";
import { toast } from "sonner";

// --- Types ---
export type LatLng = { lat: number; lng: number };
export type AddressResult = {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  lat: number;
  lng: number;
  formatted: string;
};

type LocationPickerProps = {
  onConfirm: (address: AddressResult) => void;
  onCancel: () => void;
  initialPos?: LatLng;
};

// Define libraries outside component to avoid re-load issues
const LIBRARIES: ("places" | "geometry")[] = ["places", "geometry"];
const MAP_CONTAINER_STYLE = { width: "100%", height: "400px", borderRadius: "12px" };
const DEFAULT_CENTER = { lat: 40.7128, lng: -74.0060 }; 

export function LocationPicker({ onConfirm, onCancel, initialPos }: LocationPickerProps) {
  // 1. Load API Key
  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY, 
    libraries: LIBRARIES,
  });

  const [center, setCenter] = useState<LatLng>(initialPos || DEFAULT_CENTER);
  const [selectedPos, setSelectedPos] = useState<LatLng>(initialPos || DEFAULT_CENTER);
  const [analyzing, setAnalyzing] = useState(false);

  // 2. Get Real User Location on Mount if no initial position provided
  useEffect(() => {
    if (!initialPos && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userPos = { lat: position.coords.latitude, lng: position.coords.longitude };
          setCenter(userPos);
          setSelectedPos(userPos);
        },
        () => toast.error("Could not fetch location.")
      );
    }
  }, [initialPos]);

  // --- Search Box inside Map ---
  const PlacesAutocomplete = () => {
    const {
      ready,
      value,
      suggestions: { status, data },
      setValue,
      clearSuggestions,
    } = usePlacesAutocomplete({
      requestOptions: {
        location: new google.maps.LatLng(center),
        radius: 200 * 1000,
      },
    });

    const handleSelect = async (address: string) => {
      setValue(address, false);
      clearSuggestions();
      try {
        const results = await getGeocode({ address });
        const { lat, lng } = await getLatLng(results[0]);
        setCenter({ lat, lng });
        setSelectedPos({ lat, lng });
      } catch (error) {
        console.error("Error: ", error);
      }
    };

    return (
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 w-[90%] max-w-md shadow-xl">
        <Combobox onSelect={handleSelect}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-20" />
            <ComboboxInput
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={!ready}
              className="w-full h-12 pl-10 pr-4 rounded-full border-0 shadow-sm bg-white text-sm focus:ring-2 focus:ring-primary outline-none"
              placeholder="Search map..."
            />
          </div>
          {status === "OK" && (
            <ComboboxPopover className="rounded-xl shadow-lg mt-2 overflow-hidden border-0 z-50">
              <ComboboxList className="bg-white p-0 m-0">
                {data.map(({ place_id, description }) => (
                  <ComboboxOption key={place_id} value={description} className="cursor-pointer px-4 py-3 hover:bg-gray-100 text-sm border-b last:border-0" />
                ))}
              </ComboboxList>
            </ComboboxPopover>
          )}
        </Combobox>
      </div>
    );
  };

  const handleConfirm = async () => {
    setAnalyzing(true);
    try {
      const results = await getGeocode({ location: selectedPos });
      const result = results[0];
      
      const getComponent = (type: string) => 
        result.address_components.find(c => c.types.includes(type))?.long_name || "";

      const addressData: AddressResult = {
        street: `${getComponent("street_number")} ${getComponent("route")}`.trim(),
        city: getComponent("locality") || getComponent("sublocality"),
        state: getComponent("administrative_area_level_1"),
        zipCode: getComponent("postal_code"),
        country: getComponent("country"),
        lat: selectedPos.lat,
        lng: selectedPos.lng,
        formatted: result.formatted_address
      };

      onConfirm(addressData);
    } catch (error) {
      toast.error("Could not fetch address details.");
    } finally {
      setAnalyzing(false);
    }
  };

  if (loadError) return <div className="p-4 text-red-500">Error loading maps</div>;
  if (!isLoaded) return <div className="h-[400px] flex items-center justify-center bg-muted rounded-xl"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div className="flex flex-col gap-4">
      <div className="relative rounded-xl overflow-hidden border border-border shadow-inner">
        <PlacesAutocomplete />
        <GoogleMap
          mapContainerStyle={MAP_CONTAINER_STYLE}
          center={center}
          zoom={15}
          options={{ disableDefaultUI: true, zoomControl: true }}
        >
          <Marker
            position={selectedPos}
            draggable={true}
            onDragEnd={(e) => e.latLng && setSelectedPos({ lat: e.latLng.lat(), lng: e.latLng.lng() })}
            animation={google.maps.Animation.DROP}
          />
        </GoogleMap>
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-md text-xs font-medium text-center border border-white/50">
          Drag pin to adjust
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" className="flex-1 rounded-full" onClick={onCancel}>Cancel</Button>
        <Button className="flex-1 rounded-full" onClick={handleConfirm} disabled={analyzing}>
          {analyzing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <MapPin className="w-4 h-4 mr-2" />}
          Confirm Location
        </Button>
      </div>
    </div>
  );
}
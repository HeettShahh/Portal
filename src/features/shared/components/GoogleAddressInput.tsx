/// <reference types="vite/client" />
import { useEffect, useRef, useState } from "react";
import usePlacesAutocomplete, {
  getGeocode,
  getLatLng,
} from "use-places-autocomplete";
import { useJsApiLoader } from "@react-google-maps/api";
import { Input } from "../../../components/ui/input"; 
import { MapPin, Loader2, X } from "lucide-react";
// distinct utility for merging class names (common in shadcn projects)
import { cn } from "../../../components/ui/utils";

export type GoogleAddressResult = {
  address: string;
  lat: number;
  lng: number;
  placeId: string;
  streetNumber?: string;
  route?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  countryCode?: string;
};

type GoogleAddressInputProps = {
  id?: string;
  name?: string;
  label?: string;
  placeholder?: string;
  defaultValue?: string;
  onAddressSelect: (result: GoogleAddressResult) => void;
  onInputChange?: (value: string) => void; 
  className?: string;
  required?: boolean;
  enableAutocomplete?: boolean;
  skipMaps?: boolean;
};

// ⚠️ CRITICAL: Must match TrackingMap.tsx exactly to prevent loader conflicts
const LIBRARIES: ("places" | "geometry")[] = ["places", "geometry"];

export function GoogleAddressInput(props: GoogleAddressInputProps & { skipMaps?: boolean }){
  const { skipMaps } = props;

  // 1. If skipping maps, return simple input immediately
  if (skipMaps) {
    return (
      <Input 
        id={props.id}
        name={props.name}
        placeholder={props.placeholder} 
        defaultValue={props.defaultValue} 
        className={props.className} 
        onChange={(e) => props.onInputChange?.(e.target.value)} 
      />
    );
  }
  
  const { enableAutocomplete = true } = props;

   if (!enableAutocomplete) {
    return (
      <Input
        id={props.id}
        name={props.name}
        placeholder={props.placeholder}
        defaultValue={props.defaultValue}
        onChange={(e) => props.onInputChange?.(e.target.value)}
        required={props.required}
        className={props.className}
      />
    );
  }

  // 2. Load Google API with the constant LIBRARIES array
  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY!,
    libraries: LIBRARIES,
  });

  if (loadError) return <div className="text-red-500 text-xs">Error loading Google Maps</div>;
  if (!isLoaded) return <Input disabled placeholder="Loading maps..." className={props.className} />;

  return <AddressInputInner {...props} />;
}

function AddressInputInner({
  placeholder = "Start typing address...",
  defaultValue = "",
  onAddressSelect,
  onInputChange,
  className,
  required = false,
  id,
  name
}: GoogleAddressInputProps) {
  
  const {
    ready,
    value,
    setValue,
    suggestions: { status, data },
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {},
    debounce: 300,
    defaultValue,
  });

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // ... (Keep existing useEffects for defaultValue and clickOutside) ...
  useEffect(() => {
    if (defaultValue !== undefined && defaultValue !== value) {
      setValue(defaultValue, false);
      clearSuggestions();
    }
  }, [defaultValue]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue(val);
    
    if (onInputChange) onInputChange(val); 
    
    if (val.length > 0) {
        setIsDropdownOpen(true);
    } else {
        setIsDropdownOpen(false);
    }
  };

  const handleSelect = async (address: string) => {
    // ... (Keep existing handleSelect logic) ...
    setValue(address, false);
    clearSuggestions();
    setIsDropdownOpen(false);

    try {
      const results = await getGeocode({ address });
      const { lat, lng } = await getLatLng(results[0]);
      
      const components = results[0].address_components;
      const getC = (t: string, type: 'long_name' | 'short_name' = 'long_name') => 
        components.find(c => c.types.includes(t))?.[type] || "";

      const rawCountryCode = getC("country", "short_name");
      const countryCode = rawCountryCode ? rawCountryCode.toUpperCase() : "US"; 

      onAddressSelect({
        address,
        lat,
        lng,
        placeId: results[0].place_id,
        streetNumber: getC("street_number"),
        route: getC("route"),
        city: getC("locality") || getC("sublocality"),
        state: getC("administrative_area_level_1"),
        zipCode: getC("postal_code"),
        country: getC("country"),
        countryCode: countryCode,
      });
    } catch (error) {
      console.error("Geocoding Error: ", error);
    }
  };

  return (
    // Moved className from here to the Input below, leaving only positioning classes on the wrapper
    <div 
      ref={containerRef} 
      className="relative z-0" 
      // Note: z-index logic moved to dropdown to avoid stacking context issues
    >
      <div className="relative">
        <Input
          id={id}
          name={name}
          disabled={!ready}
          value={value}
          onChange={handleInput}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
            }
          }}
          placeholder={placeholder}
          // This ensures 'h-11' and 'rounded-xl' apply to the INPUT, not the wrapper div.
          className={cn(
             "pr-10 truncate bg-background text-foreground", 
             className
          )}
          autoComplete="new-password"
          required={required}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
           {value && (
            <button 
              type="button"
              onClick={() => { 
                setValue("", false); 
                clearSuggestions(); 
                setIsDropdownOpen(false);
                if (onInputChange) onInputChange(""); 
              }}
              className="text-muted-foreground hover:text-foreground p-1"
            >
              <X className="w-4 h-4" />
            </button>
           )}
           {!ready && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
        </div>
      </div>

      {/* Dropdown Menu (Keep existing) */}
      {status === "OK" && isDropdownOpen && (
        <ul className="absolute z-[100] w-full mt-1 bg-background border border-border rounded-md shadow-2xl max-h-60 overflow-auto py-1 left-0">
          {data.map(({ place_id, description, structured_formatting }) => (
            <li
              key={place_id}
              onClick={() => handleSelect(description)}
              className="px-4 py-3 hover:bg-accent hover:text-accent-foreground cursor-pointer text-sm flex items-start gap-2 transition-colors border-b last:border-0 border-border/50"
            >
              <MapPin className="w-4 h-4 mt-1 text-muted-foreground shrink-0" />
              <div className="flex flex-col text-left">
                <span className="font-medium text-foreground">
                  {structured_formatting.main_text}
                </span>
                <span className="text-xs text-muted-foreground">
                  {structured_formatting.secondary_text}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
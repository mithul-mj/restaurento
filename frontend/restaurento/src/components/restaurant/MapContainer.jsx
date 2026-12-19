import {
  AdvancedMarker,
  APIProvider,
  Map,
  Pin,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import { useState, useRef, useEffect, useCallback } from "react";
import { X } from "lucide-react";

const libraries = ["places", "geocoding"];

const MapContent = ({ onLocationSelect, initialLat, initialLng }) => {
  const map = useMap();
  const placesLib = useMapsLibrary("places");
  const geocodingLib = useMapsLibrary("geocoding");

  const hasInitialCoords =
    typeof initialLat === "number" &&
    typeof initialLng === "number" &&
    !Number.isNaN(initialLat) &&
    !Number.isNaN(initialLng);

  const [markerPosition, setMarkerPosition] = useState(
    hasInitialCoords ? { lat: initialLat, lng: initialLng } : null
  );
  const [hasSearchText, setHasSearchText] = useState(false);

  const inputRef = useRef(null);
  const geocoderRef = useRef(null);

  useEffect(() => {
    if (
      typeof initialLat === "number" &&
      typeof initialLng === "number" &&
      !Number.isNaN(initialLat) &&
      !Number.isNaN(initialLng)
    ) {
      const coords = { lat: initialLat, lng: initialLng };
      setMarkerPosition(coords);
      map?.setCenter(coords);
      map?.setZoom(14);
    }
  }, [initialLat, initialLng, map]);

  useEffect(() => {
    if (geocodingLib) {
      geocoderRef.current = new geocodingLib.Geocoder();
    }
  }, [geocodingLib]);

  const extractDistrict = (components) => {
    if (!components) return "";
    const districtComponent = components.find((component) =>
      component.types.includes("administrative_area_level_2")
    );
    return districtComponent ? districtComponent.long_name : "";
  };

  useEffect(() => {
    if (!placesLib || !inputRef.current) return;

    const autocomplete = new placesLib.Autocomplete(inputRef.current, {
      fields: ["geometry", "name", "formatted_address", "address_components"],
    });

    autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      if (!place.geometry || !place.geometry.location) return;

      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();
      const address = place.formatted_address || place.name || "";
      const district = extractDistrict(place.address_components);

      if (place.geometry.viewport) {
        map?.fitBounds(place.geometry.viewport);
      } else {
        map?.setCenter({ lat, lng });
        map?.setZoom(15);
      }

      setMarkerPosition({ lat, lng });
      setHasSearchText(true);
      onLocationSelect({ lat, lng, address, district });
    });
  }, [placesLib, map, onLocationSelect]);

  const handleMapClick = useCallback(
    (event) => {
      if (!event.detail.latLng || !geocoderRef.current) return;

      const { lat, lng } = event.detail.latLng;
      setMarkerPosition({ lat, lng });

      geocoderRef.current.geocode(
        { location: { lat, lng } },
        (results, status) => {
          if (status === "OK" && results[0]) {
            const address = results[0].formatted_address;
            const district = extractDistrict(results[0].address_components);

            if (inputRef.current) {
              inputRef.current.value = address;
              setHasSearchText(true);
            }

            onLocationSelect({ lat, lng, address, district });
          } else {
            onLocationSelect({ lat, lng, address: "", district: "" });
          }
        }
      );
    },
    [onLocationSelect]
  );

  const handleClear = () => {
    if (inputRef.current) {
      inputRef.current.value = "";
      inputRef.current.focus();
      setHasSearchText(false);
    }
  };

  return (
    <>
      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-[420px] max-w-[calc(100%-1.5rem)] z-10 flex items-center">
        <input
          ref={inputRef}
          type="text"
          aria-label="Search for a restaurant location"
          className="w-full h-10 pl-3.5 pr-9 rounded-lg border border-gray-200 shadow-sm text-sm outline-none bg-white focus:border-[#ff5e00] focus:ring-2 focus:ring-[#ff5e00]/15 transition-colors"
          placeholder="Search for a location..."
          onChange={(e) => setHasSearchText(e.target.value.length > 0)}
        />
        {hasSearchText && (
          <button
            onClick={handleClear}
            aria-label="Clear location search"
            className="absolute right-2 p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            type="button"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <Map
        defaultCenter={
          hasInitialCoords
            ? { lat: initialLat, lng: initialLng }
            : { lat: 28.6139, lng: 77.209 }
        }
        defaultZoom={hasInitialCoords ? 14 : 10}
        gestureHandling="greedy"
        disableDefaultUI={true}
        onClick={handleMapClick}
        mapId={import.meta.env.VITE_GOOGLE_MAPS_ID || "DEMO_MAP_ID"}
      >
        {markerPosition && (
          <AdvancedMarker position={markerPosition}>
            <Pin
              background={"#ff5e00"}
              glyphColor={"#fff"}
              borderColor={"#cc4b00"}
            />
          </AdvancedMarker>
        )}
      </Map>
    </>
  );
};

const MapContainer = ({ onLocationSelect, initialLat, initialLng }) => {
  return (
    <div className="w-full h-[320px] sm:h-[400px] md:h-[460px] relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
      <APIProvider
        apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
        libraries={libraries}
      >
        <MapContent
          onLocationSelect={onLocationSelect}
          initialLat={initialLat}
          initialLng={initialLng}
        />
      </APIProvider>
    </div>
  );
};

export default MapContainer;

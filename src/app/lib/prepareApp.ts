import { initializeAds } from "../../common/lib/ads/admob";
import { loadClientId } from "../../common/lib/clientId";
import { warmUpLocation } from "../../common/lib/userLocationManager";

warmUpLocation();
initializeAds();
void loadClientId();

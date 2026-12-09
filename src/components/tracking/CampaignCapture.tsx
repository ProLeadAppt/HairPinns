import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { captureCampaign } from '@/lib/campaignAttribution';

export default function CampaignCapture() {
  const { search } = useLocation();
  useEffect(() => { captureCampaign(search); }, [search]);
  useEffect(() => {
    const recapture = () => captureCampaign();
    document.addEventListener('visitorConsentCollected', recapture);
    return () => document.removeEventListener('visitorConsentCollected', recapture);
  }, []);
  return null;
}

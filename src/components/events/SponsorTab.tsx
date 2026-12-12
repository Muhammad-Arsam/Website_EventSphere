'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { sponsorService } from '@/api/sponsorService';
import { Sponsor } from '@/types/sponsor.types';
import SponsorList from '@/components/sponsor/SponsorList';
import AddSponsorModal from '@/components/sponsor/AddSponsorModal';
import DeleteSponsorModal from '@/components/sponsor/DeleteSponsorModal';
import Alert from '@/components/ui/alert/Alert';
import { TabEmpty, TabHeader, TabSkeleton } from './eventTabShared';
import { useOnDataChanged } from '@/utils/dataSync';

interface SponsorTabProps {
  eventId: string;
}

export default function SponsorTab({ eventId }: SponsorTabProps) {
  const [sponsors, setSponsors]               = useState<Sponsor[]>([]);
  const [isLoading, setIsLoading]             = useState(false);
  const [isModalOpen, setIsModalOpen]         = useState(false);
  const [deletingSponsor, setDeletingSponsor] = useState<Sponsor | null>(null);
  const [isDeleteOpen, setIsDeleteOpen]       = useState(false);
  const [alert, setAlert]                     = useState<{
    variant: 'success' | 'error'; title: string; message: string;
  } | null>(null);

  const showAlert = useCallback((variant: 'success' | 'error', title: string, message: string) => {
    setAlert({ variant, title, message });
    setTimeout(() => setAlert(null), 3500);
  }, []);

  const fetchSponsors = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await sponsorService.getSponsors(eventId);
      setSponsors(data);
    } catch (err: any) {
      showAlert('error', 'Load Failed', err.message || 'Failed to load sponsors.');
    } finally {
      setIsLoading(false);
    }
  }, [eventId, showAlert]);

  useEffect(() => {
    fetchSponsors();
  }, [fetchSponsors]);

  // changed by the assistant: reload the sponsors quietly
  useOnDataChanged(async () => {
    try {
      setSponsors(await sponsorService.getSponsors(eventId));
    } catch {
      // keep the list that is shown
    }
  });

  const handleDeleteRequest = (sponsor: Sponsor) => {
    setDeletingSponsor(sponsor);
    setIsDeleteOpen(true);
  };

  const handleDeleteClose = () => {
    setIsDeleteOpen(false);
    setDeletingSponsor(null);
  };

  // Summary stats
  const tierCounts = sponsors.reduce<Record<string, number>>((acc, s) => {
    const tier = s.sponsorTier ?? 'OTHER';
    acc[tier] = (acc[tier] ?? 0) + 1;
    return acc;
  }, {});

  const platinumCount = tierCounts['PLATINUM'] ?? 0;
  const goldCount     = tierCounts['GOLD']     ?? 0;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">

      {/* Alert toast */}
      {alert && (
        <div className="fixed top-6 right-6 z-99999 w-full max-w-sm drop-shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
          <Alert
            key={alert.title}
            variant={alert.variant}
            title={alert.title}
            message={alert.message}
          />
        </div>
      )}

      {/* Loading → Empty → Content */}
      {isLoading ? (
        <TabSkeleton rows={3} />

      ) : sponsors.length === 0 ? (
        <TabEmpty
          icon={Building2}
          title="No sponsors yet"
          text="Add sponsors to showcase your event partners. Assign tiers like Platinum, Gold, Silver, or Bronze."
          actionLabel="Add Sponsor"
          onAction={() => setIsModalOpen(true)}
        />

      ) : (
        <>
          <TabHeader
            title="Sponsors"
            subtitle="Manage event sponsors and their tiers."
            count={sponsors.length}
            actionLabel="Add Sponsor"
            onAction={() => setIsModalOpen(true)}
          />

          <SponsorList
            sponsors={sponsors}
            onDelete={handleDeleteRequest}
          />
        </>
      )}

      {/* Add Modal */}
      <AddSponsorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        eventId={eventId}
        onSuccess={fetchSponsors}
        showAlert={showAlert}
      />

      {/* Delete Confirmation Modal */}
      <DeleteSponsorModal
        isOpen={isDeleteOpen}
        onClose={handleDeleteClose}
        eventId={eventId}
        sponsor={deletingSponsor}
        onSuccess={fetchSponsors}
        showAlert={showAlert}
      />
    </div>
  );
}
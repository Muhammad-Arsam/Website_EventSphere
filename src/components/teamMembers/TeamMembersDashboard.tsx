'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, SearchX } from 'lucide-react';
import PageSizeSelect from '@/components/common/pagination/PageSizeSelect';
import PaginationBar from '@/components/common/pagination/PaginationBar';
import { usePagination } from '@/hooks/usePagination';
import type { AddMemberRequest, TeamMember } from '@/types/member.types';
import { filterMembers, getTeamCounts, sortMembers, TEAM_DEFAULT_PAGE_SIZE, TEAM_PAGE_SIZES } from './teamHelpers';
import { Reveal, StatusMessage } from './teamShared';
import type { ConfirmTarget, CredentialsView, SortKey } from './teamTypes';
import AddMemberModal from './parts/AddMemberModal';
import ConfirmMemberModal from './parts/ConfirmMemberModal';
import CredentialsModal from './parts/CredentialsModal';
import MemberCard from './parts/MemberCard';
import TeamEmpty from './parts/TeamEmpty';
import TeamHero from './parts/TeamHero';
import TeamKpis from './parts/TeamKpis';
import TeamSkeleton from './parts/TeamSkeleton';
import TeamToast from './parts/TeamToast';
import TeamToolbar from './parts/TeamToolbar';
import { useTeamMembers } from './parts/useTeamMembers';

const LINK_BUTTON =
  'inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600';

// The Team Members page (organizer only). The data and actions live in useTeamMembers,
// the small pieces live in ./parts, and this file only puts them together.
export default function TeamMembersDashboard() {
  const {
    members, organizationId, loading, refreshing, error, noOrganization, loadedAt, busy, toast,
    reload, addMember, resetPassword, deleteMember,
  } = useTeamMembers();

  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('newest');

  // Which window is open
  const [addOpen, setAddOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(null);
  const [credentials, setCredentials] = useState<CredentialsView | null>(null);

  const counts = useMemo(() => getTeamCounts(members, loadedAt), [members, loadedAt]);
  const visible = useMemo(() => sortMembers(filterMembers(members, query), sort), [members, query, sort]);
  const pagination = usePagination(visible, TEAM_DEFAULT_PAGE_SIZE);

  const changeQuery = (value: string) => {
    setQuery(value);
    pagination.setPage(1);
  };
  const changeSort = (value: SortKey) => {
    setSort(value);
    pagination.setPage(1);
  };

  /* ───── actions ───── */

  // A failure is thrown to the form, which shows it next to the right input
  const handleAdd = async (data: AddMemberRequest) => {
    const result = await addMember(data);
    setAddOpen(false);
    setCredentials({ kind: 'added', data: result });
  };

  // The hook already showed the success or error toast, so a failure only needs to close the window
  const handleConfirm = async () => {
    if (!confirmTarget) return;
    const { member, action } = confirmTarget;
    try {
      if (action === 'delete') {
        await deleteMember(member);
      } else {
        const result = await resetPassword(member);
        setCredentials({ kind: 'reset', data: result });
      }
    } catch {
      // toast already shown
    } finally {
      setConfirmTarget(null);
    }
  };

  const askReset = (member: TeamMember) => setConfirmTarget({ member, action: 'reset' });
  const askDelete = (member: TeamMember) => setConfirmTarget({ member, action: 'delete' });

  /* ───── states ───── */

  if (loading) return <TeamSkeleton />;

  if (noOrganization) {
    return (
      <StatusMessage variant="empty" title="No organization found" text={error ?? ''}>
        <Link href="/create-organization" className={LINK_BUTTON}>
          <Plus className="h-4 w-4" /> Create organization
        </Link>
      </StatusMessage>
    );
  }

  // The first load failed, so there is nothing to show yet
  if (error && members.length === 0) {
    return <StatusMessage variant="error" title="Couldn't load team members" text={error} onRetry={reload} />;
  }

  return (
    <div className="space-y-6 pb-20">
      <TeamHero
        counts={counts}
        now={loadedAt}
        canAdd={Boolean(organizationId)}
        refreshing={refreshing}
        onAdd={() => setAddOpen(true)}
        onReload={reload}
      />

      {/* A refresh failed, but the old list stays visible */}
      {error && (
        <StatusMessage variant="error" title="Couldn't refresh team members" text={error} onRetry={reload} />
      )}

      {members.length === 0 ? (
        <TeamEmpty onAdd={() => setAddOpen(true)} />
      ) : (
        <>
          <TeamKpis counts={counts} />

          <Reveal>
            <TeamToolbar query={query} onQuery={changeQuery} sort={sort} onSort={changeSort} />
          </Reveal>

          {visible.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center rounded-3xl border border-dashed border-gray-300 bg-white/80 p-10 text-center shadow-sm dark:border-gray-700 dark:bg-white/3"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                <SearchX className="h-7 w-7" />
              </div>
              <p className="mb-1 font-semibold text-gray-900 dark:text-white">No matching team members</p>
              <p className="max-w-md text-sm text-gray-500 dark:text-gray-400">Try a different search.</p>
              <button
                type="button"
                onClick={() => changeQuery('')}
                className="mt-5 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-white/5"
              >
                Clear search
              </button>
            </motion.div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {pagination.pageItems.map((member, index) => (
                  <motion.div
                    key={member.memberId}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.04 }}
                  >
                    <MemberCard member={member} now={loadedAt} busy={busy} onReset={askReset} onDelete={askDelete} />
                  </motion.div>
                ))}
              </div>

              {/* Page controls only when there is more than the smallest page */}
              {pagination.totalItems > TEAM_PAGE_SIZES[0] && (
                <div className="rounded-3xl border border-white/50 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
                  <PageSizeSelect
                    value={pagination.pageSize}
                    onChange={pagination.setPageSize}
                    options={TEAM_PAGE_SIZES}
                    tone="mint"
                  />
                  <PaginationBar
                    page={pagination.page}
                    totalPages={pagination.totalPages}
                    from={pagination.from}
                    to={pagination.to}
                    totalItems={pagination.totalItems}
                    onPageChange={pagination.setPage}
                    itemLabel="members"
                    tone="mint"
                  />
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* Windows. The toast is last, so it always shows on top of them. */}
      {addOpen && <AddMemberModal onSubmit={handleAdd} onClose={() => setAddOpen(false)} />}
      {confirmTarget && (
        <ConfirmMemberModal
          target={confirmTarget}
          loading={busy?.memberId === confirmTarget.member.memberId}
          onConfirm={handleConfirm}
          onClose={() => setConfirmTarget(null)}
        />
      )}
      {credentials && <CredentialsModal credentials={credentials} onClose={() => setCredentials(null)} />}

      <TeamToast toast={toast} />
    </div>
  );
}

import React, { useState } from 'react';
import { Api } from '../../lib/api';
import { getGroupedSizeBreakdown } from '../../lib/sizing';

const ARTWORK_STATUSES = ['Designer Assigned', '3D Proof Sent', 'Approved', 'In Production'];

export default function AdminInquiriesTab({
  inquiries = [],
  artworkRequests = [],
  onRefresh,
  showToast,
  initialSubTab = 'inquiries'
}) {
  const [subTab, setSubTab] = useState(initialSubTab);
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyNotes, setReplyNotes] = useState('');

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyTarget) return;
    try {
      await Api.replyInquiry(replyTarget.id, replyNotes || 'Responded via WhatsApp / Email');
      showToast(`Inquiry #${replyTarget.id} marked replied.`);
      setReplyTarget(null);
      setReplyNotes('');
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleDeleteInquiry = async (id) => {
    if (!window.confirm('Delete this inquiry?')) return;
    try {
      await Api.deleteInquiry(id);
      showToast('Inquiry deleted.');
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleArtworkStatus = async (id, status) => {
    try {
      await Api.updateArtworkStatus(id, status);
      showToast(`Artwork request status set to "${status}".`);
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  const handleDeleteArtwork = async (id) => {
    if (!window.confirm('Delete this 3D artwork quote request?')) return;
    try {
      await Api.deleteArtworkRequest(id);
      showToast('Artwork request deleted.');
      await onRefresh();
    } catch (err) {
      showToast(err.message, true);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-label text-label-sm uppercase tracking-widest text-athletic-red">LEADS &amp; CUSTOM STUDIO</p>
        <h1 className="font-display text-headline-lg uppercase text-on-surface-dark">INQUIRIES &amp; 3D ARTWORK QUOTES</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSubTab('inquiries')}
          className={`px-4 py-2 rounded-full font-label text-xs uppercase ${
            subTab === 'inquiries'
              ? 'bg-primary text-on-primary'
              : 'bg-surface-dark-container border border-outline-dark text-on-surface-dark-variant'
          }`}
        >
          Contact Inquiries ({inquiries.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('artwork')}
          className={`px-4 py-2 rounded-full font-label text-xs uppercase ${
            subTab === 'artwork'
              ? 'bg-primary text-on-primary'
              : 'bg-surface-dark-container border border-outline-dark text-on-surface-dark-variant'
          }`}
        >
          3D Customizer Quotes ({artworkRequests.length})
        </button>
      </div>

      {subTab === 'inquiries' ? (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="rounded-2xl bg-surface-dark-container border border-outline-dark p-10 text-center text-on-surface-dark-variant">
              No contact inquiries yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div key={inq.id} className="rounded-2xl bg-surface-dark-container border border-outline-dark p-5 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outline-dark pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-title text-base font-bold text-on-surface-dark">{inq.name}</h3>
                      <span className="font-mono text-xs text-primary-container">{inq.email}</span>
                      {inq.phone && <span className="font-mono text-xs text-on-surface-dark-variant">{inq.phone}</span>}
                    </div>
                    <p className="text-xs text-on-surface-dark-variant mt-0.5">
                      {[inq.sport, Number(inq.qty) > 0 ? `Qty: ${inq.qty}` : '', inq.subject].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-label uppercase ${
                        inq.status === 'new'
                          ? 'bg-athletic-red/20 text-athletic-red border border-athletic-red/40'
                          : 'bg-green-500/15 text-green-400 border border-green-500/30'
                      }`}
                    >
                      {inq.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTarget(inq);
                        setReplyNotes(inq.reply_notes || '');
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-primary hover:bg-dark-red text-on-primary text-xs font-label uppercase"
                    >
                      Reply / Note
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteInquiry(inq.id)}
                      className="w-8 h-8 rounded-lg bg-surface-dark border border-outline-dark hover:border-athletic-red hover:text-athletic-red inline-flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                </div>
                <p className="text-sm text-on-surface-dark leading-relaxed">{inq.message}</p>
                {inq.reply_notes && (
                  <p className="text-xs text-green-400 bg-green-500/10 border border-green-500/20 rounded-xl px-3 py-2">
                    Admin Note: {inq.reply_notes}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {artworkRequests.length === 0 ? (
            <div className="md:col-span-2 rounded-2xl bg-surface-dark-container border border-outline-dark p-10 text-center text-on-surface-dark-variant">
              No 3D Customizer quotes submitted yet.
            </div>
          ) : (
            artworkRequests.map((art) => (
              <div key={art.id} className="rounded-2xl bg-surface-dark-container border border-outline-dark p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3 border-b border-outline-dark pb-3">
                  <div>
                    <span className="font-mono text-xs text-athletic-red font-bold">{art.request_number}</span>
                    <h3 className="font-title text-base font-bold text-on-surface-dark">{art.customer_name}</h3>
                    <p className="text-xs font-mono text-on-surface-dark-variant">{art.contact_info}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={art.status}
                      onChange={(e) => handleArtworkStatus(art.id, e.target.value)}
                      className="rounded-xl bg-surface-dark border border-outline-dark px-2.5 py-1.5 text-xs focus:border-athletic-red focus:outline-none"
                    >
                      {ARTWORK_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteArtwork(art.id)}
                      className="w-8 h-8 rounded-lg bg-surface-dark border border-outline-dark hover:border-athletic-red hover:text-athletic-red inline-flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                </div>

                <div className="text-xs text-on-surface-dark-variant space-y-1.5">
                  <p className="flex flex-wrap items-center gap-1.5">
                    <span>
                      <strong className="text-on-surface-dark">Product Name:</strong> {art.product_name}
                    </span>
                    {art.order_category && (
                      <span className="px-2 py-0.5 rounded-full bg-primary/15 border border-athletic-red/30 text-[10px] font-label uppercase text-primary-container">
                        {art.order_category}
                      </span>
                    )}
                    <span>
                      · <strong className="text-on-surface-dark">Qty:</strong> {art.qty}
                    </span>
                  </p>
                  {(() => {
                    const groups = getGroupedSizeBreakdown(art.order_category, art.size_breakdown);
                    if (!groups.length) return null;
                    return (
                      <div className="flex flex-col gap-1">
                        {groups.map((grp, gIdx) => (
                          <div key={`${grp.category}-${gIdx}`} className="flex flex-wrap items-center gap-1">
                            <strong className="text-on-surface-dark mr-1">
                              {groups.length > 1 && grp.category ? `${grp.category} Sizes:` : 'Sizes:'}
                            </strong>
                            {grp.entries.map(([sz, count]) => (
                              <span
                                key={sz}
                                className="px-2 py-0.5 rounded bg-surface-dark border border-outline-dark font-mono text-[11px] text-on-surface-dark"
                              >
                                {sz} × {count}
                              </span>
                            ))}
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                  {(art.team_name || art.player_number || art.player_name) && (
                    <p>
                      <strong className="text-on-surface-dark">Roster Mockup:</strong>{' '}
                      {[art.team_name, art.player_number ? `#${art.player_number}` : '', art.player_name].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {art.notes && <p><strong className="text-on-surface-dark">Notes:</strong> {art.notes}</p>}
                </div>

                {(art.logo_data || art.back_logo_data || art.size_chart_data) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {art.logo_data && (
                      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-dark border border-outline-dark">
                        <img
                          src={art.logo_data}
                          alt={art.logo_filename || 'Uploaded front design'}
                          className="w-14 h-14 rounded-lg object-contain bg-primary-black border border-outline-dark shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="font-label text-[10px] uppercase tracking-wider text-primary-container block">
                            Front Design
                          </span>
                          <p className="text-xs font-mono text-on-surface-dark truncate">
                            {art.logo_filename || 'front-design'}
                          </p>
                          <a
                            href={art.logo_data}
                            download={art.logo_filename || 'front-design'}
                            className="text-[11px] font-label uppercase text-athletic-red hover:underline"
                          >
                            Download Front
                          </a>
                        </div>
                      </div>
                    )}

                    {art.back_logo_data && (
                      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-surface-dark border border-outline-dark">
                        <img
                          src={art.back_logo_data}
                          alt={art.back_logo_filename || 'Uploaded back design'}
                          className="w-14 h-14 rounded-lg object-contain bg-primary-black border border-outline-dark shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="font-label text-[10px] uppercase tracking-wider text-primary-container block">
                            Back Design
                          </span>
                          <p className="text-xs font-mono text-on-surface-dark truncate">
                            {art.back_logo_filename || 'back-design'}
                          </p>
                          <a
                            href={art.back_logo_data}
                            download={art.back_logo_filename || 'back-design'}
                            className="text-[11px] font-label uppercase text-athletic-red hover:underline"
                          >
                            Download Back
                          </a>
                        </div>
                      </div>
                    )}

                    {art.size_chart_data && (
                      <div className="sm:col-span-2 flex items-center gap-3 p-2.5 rounded-xl bg-surface-dark border border-outline-dark">
                        {art.size_chart_data.startsWith('data:image/') ? (
                          <img
                            src={art.size_chart_data}
                            alt={art.size_chart_filename || 'Customer size chart'}
                            className="w-14 h-14 rounded-lg object-contain bg-primary-black border border-outline-dark shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-lg bg-primary-black border border-outline-dark shrink-0 flex items-center justify-center text-athletic-red">
                            <span className="material-symbols-outlined text-2xl">description</span>
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <span className="font-label text-[10px] uppercase tracking-wider text-primary-container block">
                            Customer Size Chart File
                          </span>
                          <p className="text-xs font-mono text-on-surface-dark truncate">
                            {art.size_chart_filename || 'size-chart'}
                          </p>
                          <a
                            href={art.size_chart_data}
                            download={art.size_chart_filename || 'size-chart'}
                            className="text-[11px] font-label uppercase text-athletic-red hover:underline"
                          >
                            Download Size Chart
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {replyTarget && (
        <div className="fixed inset-0 z-50 bg-primary-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleReplySubmit}
            className="w-full max-w-md rounded-3xl bg-surface-dark-container border border-outline-dark p-6 flex flex-col gap-4 shadow-2xl"
          >
            <h2 className="font-headline text-headline-sm uppercase">Mark Reply for {replyTarget.name}</h2>
            <textarea
              rows={3}
              required
              value={replyNotes}
              onChange={(e) => setReplyNotes(e.target.value)}
              placeholder="Summary of quote or email/WhatsApp response sent..."
              className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2.5 text-sm focus:border-athletic-red focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="px-4 py-2 rounded-full border border-outline-dark text-xs font-label uppercase"
              >
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-full bg-primary hover:bg-dark-red text-on-primary text-xs font-label uppercase">
                Save Reply
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

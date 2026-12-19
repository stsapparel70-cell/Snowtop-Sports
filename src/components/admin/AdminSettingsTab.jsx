import React, { useState, useEffect } from 'react';
import { Api } from '../../lib/api';
import ImageField from './ImageField';

export default function AdminSettingsTab({ settings = {}, onRefresh, showToast }) {
  const [form, setForm] = useState(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    setForm(settings || {});
  }, [settings]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await Api.updateSettings(form);
      showToast('Site settings updated successfully.');
      await onRefresh('settings');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSavingSettings(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) {
      showToast('New password and confirmation do not match.', true);
      return;
    }
    setSavingPw(true);
    try {
      await Api.changePassword(pwForm.current_password, pwForm.new_password);
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
      showToast('Admin password updated successfully.');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="font-label text-label-sm uppercase tracking-widest text-athletic-red">SYSTEM CONFIGURATION</p>
        <h1 className="font-display text-headline-lg uppercase text-on-surface-dark">SITE SETTINGS &amp; SECURITY</h1>
      </div>

      <form onSubmit={handleSaveSettings} className="rounded-3xl bg-surface-dark-container border border-outline-dark p-6 flex flex-col gap-5">
        <h2 className="font-headline text-headline-sm uppercase border-b border-outline-dark pb-3">
          Storefront Contact, Badges &amp; Footer
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ['site_name', 'Brand Name'],
            ['phone', 'Support Phone'],
            ['whatsapp', 'WhatsApp Number'],
            ['email', 'Contact Email'],
            ['turnaround_badge', 'Turnaround Badge'],
            ['proofs_badge', 'Proofs Badge'],
            ['min_order_badge', 'Min Order Badge'],
            ['factory_badge', 'Factory Badge']
          ].map(([key, label]) => (
            <label key={key} className="flex flex-col gap-1">
              <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">{label}</span>
              <input
                type="text"
                value={form[key] || ''}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
              />
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Factory Address</span>
            <input
              type="text"
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Working Hours (Weekdays)</span>
            <input
              type="text"
              value={form.working_hours_weekday || ''}
              onChange={(e) => setForm({ ...form, working_hours_weekday: e.target.value })}
              className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Working Hours (Weekend)</span>
            <input
              type="text"
              value={form.working_hours_weekend || ''}
              onChange={(e) => setForm({ ...form, working_hours_weekend: e.target.value })}
              placeholder="e.g. Sunday: Production Only"
              className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Support Hours</span>
            <input
              type="text"
              value={form.support_hours || ''}
              onChange={(e) => setForm({ ...form, support_hours: e.target.value })}
              placeholder="e.g. WhatsApp Support: 24/7 Available"
              className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Dispatch Info</span>
            <input
              type="text"
              value={form.dispatch_info || ''}
              onChange={(e) => setForm({ ...form, dispatch_info: e.target.value })}
              placeholder="e.g. Order Dispatch: Worldwide Daily"
              className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Worldwide Shipping Notice</span>
            <input
              type="text"
              value={form.worldwide_shipping || ''}
              onChange={(e) => setForm({ ...form, worldwide_shipping: e.target.value })}
              className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Copyright Line</span>
            <input
              type="text"
              value={form.copyright_text || ''}
              onChange={(e) => setForm({ ...form, copyright_text: e.target.value })}
              className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            ['facebook_url', 'Facebook URL'],
            ['instagram_url', 'Instagram URL'],
            ['threads_url', 'Threads URL']
          ].map(([key, label]) => (
            <label key={key} className="flex flex-col gap-1">
              <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">{label}</span>
              <input
                type="url"
                value={form[key] || ''}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
              />
            </label>
          ))}
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">About Brand Summary</span>
          <textarea
            rows={3}
            value={form.about_text || ''}
            onChange={(e) => setForm({ ...form, about_text: e.target.value })}
            className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
          />
        </label>

        {/* About Us Page Images */}
        <div className="border-t border-outline-dark pt-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-headline text-base uppercase text-on-surface-dark">About Us Page Images</h3>
              <p className="text-xs text-on-surface-dark-variant">
                Customize the top hero banner and all 4 manufacturing step images shown on the About Us page.
              </p>
            </div>
          </div>

          <ImageField
            label="About Us Hero Banner Image"
            value={form.about_banner_img || ''}
            onChange={(val) => setForm({ ...form, about_banner_img: val })}
            placeholder="/images/stitch_factory_jersey.jpg"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ImageField
              label="Step 01 · Free 3D Uniform Proof Image"
              value={form.about_step1_img || ''}
              onChange={(val) => setForm({ ...form, about_step1_img: val })}
              placeholder="/images/jersey_7v7_front.jpg"
            />
            <ImageField
              label="Step 02 · HD Dye Sublimation Image"
              value={form.about_step2_img || ''}
              onChange={(val) => setForm({ ...form, about_step2_img: val })}
              placeholder="/images/stitch_factory_jersey.jpg"
            />
            <ImageField
              label="Step 03 · Flatlock Construction Image"
              value={form.about_step3_img || ''}
              onChange={(val) => setForm({ ...form, about_step3_img: val })}
              placeholder="/images/jersey_compression_back.png"
            />
            <ImageField
              label="Step 04 · QC & Global Dispatch Image"
              value={form.about_step4_img || ''}
              onChange={(val) => setForm({ ...form, about_step4_img: val })}
              placeholder="/images/jersey_7v7_back.jpg"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-2.5 rounded-full bg-primary hover:bg-dark-red text-on-primary text-xs font-label uppercase shadow-lg"
          >
            {savingSettings ? 'Saving Settings...' : 'Save Storefront Settings'}
          </button>
        </div>
      </form>

      <form onSubmit={handlePasswordChange} className="rounded-3xl bg-surface-dark-container border border-outline-dark p-6 flex flex-col gap-4 max-w-xl">
        <h2 className="font-headline text-headline-sm uppercase border-b border-outline-dark pb-3">
          Change Admin Password
        </h2>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Current Password</span>
          <input
            type="password"
            required
            value={pwForm.current_password}
            onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
            className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
          />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">New Password (min 8 chars)</span>
            <input
              type="password"
              required
              minLength={8}
              value={pwForm.new_password}
              onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
              className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-xs uppercase text-on-surface-dark-variant">Confirm New Password</span>
            <input
              type="password"
              required
              minLength={8}
              value={pwForm.confirm_password}
              onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
              className="rounded-xl bg-surface-dark border border-outline-dark px-3.5 py-2 text-sm focus:border-athletic-red focus:outline-none"
            />
          </label>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPw}
            className="px-6 py-2.5 rounded-full bg-surface-dark-elevated border border-outline-dark hover:border-athletic-red text-xs font-label uppercase"
          >
            {savingPw ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}

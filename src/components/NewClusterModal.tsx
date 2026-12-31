import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { BUSINESS_PRESETS } from '../data/samplePacks';
import type { BusinessProfile, ContentClusterPack } from '../types/seo';

interface NewClusterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPackCreated: (pack: ContentClusterPack) => void;
}

export default function NewClusterModal({
  isOpen,
  onClose,
  onPackCreated,
}: NewClusterModalProps) {
  const [business, setBusiness] = useState<BusinessProfile>(BUSINESS_PRESETS[1].business);
  const [clusterTopic, setClusterTopic] = useState(BUSINESS_PRESETS[1].clusterTopic);
  const [supportingCount, setSupportingCount] = useState(4);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const applyPreset = (idx: number) => {
    const preset = BUSINESS_PRESETS[idx];
    if (!preset) return;
    setBusiness(preset.business);
    setClusterTopic(preset.clusterTopic);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch('/api/seo/generate-cluster', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business,
          clusterTopic,
          supportingCount,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate SEO content cluster.');
      }
      onPackCreated(data as ContentClusterPack);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while generating.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/45 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-cluster-title"
    >
      <div className="w-full max-w-2xl bg-white border border-[#E4E7EC] rounded-2xl shadow-xl overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between gap-4">
          <div>
            <h2
              id="new-cluster-title"
              className="font-display text-[20px] font-semibold text-[#111827]"
            >
              Generate New SEO Content Cluster
            </h2>
            <p className="text-[13px] text-[#475467] mt-0.5">
              Builds 1 pillar blog, {supportingCount} supporting blogs, keyword intent map, and internal link blueprint.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            className="p-2 text-[#667085] hover:text-[#111827] hover:bg-[#F2F4F7] rounded-lg transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Quick Starter Presets */}
          <div>
            <div className="text-[12px] font-medium text-[#475467] mb-2">
              Quick Business Presets
            </div>
            <div className="flex flex-wrap gap-2">
              {BUSINESS_PRESETS.map((preset, idx) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(idx)}
                  className="px-3 py-1.5 text-[12px] font-medium text-[#344054] bg-[#F7F8FA] border border-[#E4E7EC] rounded-lg hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#111827]">Business Name *</span>
              <input
                type="text"
                required
                value={business.businessName}
                onChange={(e) => setBusiness({ ...business, businessName: e.target.value })}
                placeholder="e.g. Northstar Growth Lab"
                className="w-full px-3 py-2 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#111827]">Business Type / Niche *</span>
              <input
                type="text"
                required
                value={business.businessType}
                onChange={(e) => setBusiness({ ...business, businessType: e.target.value })}
                placeholder="e.g. Dental Clinic, Salon, Digital Agency"
                className="w-full px-3 py-2 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#111827]">Primary City / Location *</span>
              <input
                type="text"
                required
                value={business.city}
                onChange={(e) => setBusiness({ ...business, city: e.target.value })}
                placeholder="e.g. Mumbai, Bangalore, Austin"
                className="w-full px-3 py-2 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#111827]">Neighborhoods / Service Areas</span>
              <input
                type="text"
                value={business.neighborhoods}
                onChange={(e) => setBusiness({ ...business, neighborhoods: e.target.value })}
                placeholder="e.g. Bandra, Lower Parel, Andheri West"
                className="w-full px-3 py-2 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#111827]">Core Services *</span>
            <input
              type="text"
              required
              value={business.coreServices}
              onChange={(e) => setBusiness({ ...business, coreServices: e.target.value })}
              placeholder="e.g. Technical SEO, content clusters, Google Ads, CRO"
              className="w-full px-3 py-2 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#111827]">Main Cluster Topic</span>
            <input
              type="text"
              value={clusterTopic}
              onChange={(e) => setClusterTopic(e.target.value)}
              placeholder="Leave blank to auto-derive from business type + city"
              className="w-full px-3 py-2 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#111827]">Target Audience</span>
              <input
                type="text"
                value={business.targetAudience}
                onChange={(e) => setBusiness({ ...business, targetAudience: e.target.value })}
                placeholder="e.g. Founders, parents, local homeowners"
                className="w-full px-3 py-2 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#111827]">Website Domain</span>
              <input
                type="text"
                value={business.websiteDomain}
                onChange={(e) => setBusiness({ ...business, websiteDomain: e.target.value })}
                placeholder="e.g. yourbusiness.com"
                className="w-full px-3 py-2 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#111827]">Primary Business Goal</span>
              <input
                type="text"
                value={business.primaryGoal}
                onChange={(e) => setBusiness({ ...business, primaryGoal: e.target.value })}
                placeholder="e.g. Book strategy consultations"
                className="w-full px-3 py-2 text-[13.5px] border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
            </label>

            <div className="space-y-1">
              <span className="block text-[12.5px] font-medium text-[#111827]">
                Supporting Cluster Blogs
              </span>
              <div className="flex items-center gap-1 p-1 bg-[#F2F4F7] rounded-lg">
                {[3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setSupportingCount(num)}
                    className={`flex-1 py-1.5 text-[12.5px] font-medium rounded-md transition-colors cursor-pointer ${
                      supportingCount === num
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-[#475467] hover:text-[#111827]'
                    }`}
                  >
                    {num} blogs
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="px-4 py-3 border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-[13px] rounded-lg">
              {error}
            </div>
          )}

          <div className="pt-2 border-t border-[#E4E7EC] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="px-4 py-2 text-[13px] font-medium text-[#344054] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center gap-2 px-5 py-2 text-[13px] font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Cluster…
                </>
              ) : (
                'Generate Cluster Pack'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

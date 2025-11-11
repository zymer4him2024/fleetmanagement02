// src/components/settings/CompanySettingsModal.tsx
import { useState, useRef, useEffect, type ChangeEvent, type FormEvent } from 'react';
import { useFleetTheme } from '../../lib/ui';
import type { CompanyProfile } from '../../lib/data/types';

type CompanySettingsModalProps = {
  profile: CompanyProfile | null;
  loading: boolean;
  onSave: (data: Partial<CompanyProfile>) => Promise<void>;
  onClose: () => void;
};

export function CompanySettingsModal({
  profile,
  loading: _loading,
  onSave,
  onClose,
}: CompanySettingsModalProps) {
  const theme = useFleetTheme();
  const [formData, setFormData] = useState({
    name: profile?.name ?? '',
    industry: profile?.industry ?? '',
    address: profile?.address ?? '',
    phone: profile?.phone ?? '',
    email: profile?.email ?? '',
    website: profile?.website ?? '',
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>(profile?.logoUrl ?? '');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name,
        industry: profile.industry ?? '',
        address: profile.address ?? '',
        phone: profile.phone ?? '',
        email: profile.email ?? '',
        website: profile.website ?? '',
      });
      setLogoPreview(profile.logoUrl);
    }
  }, [profile]);

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    setSaving(true);
    try {
      const updates: Partial<CompanyProfile> = {
        ...formData,
      };

      // If a new logo file is selected, convert to base64 for storage
      if (logoFile) {
        updates.logoUrl = logoPreview;
      }

      await onSave(updates);
      onClose();
    } catch (error) {
      console.error('Failed to save company profile:', error);
      alert('Failed to save company profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 2000,
        }}
      />

      {/* Modal */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '90%',
          maxWidth: 600,
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: theme.tokens.color.surface.base,
          borderRadius: theme.radius('xl'),
          border: `1px solid ${theme.tokens.color.border.subtle}`,
          boxShadow: '0 24px 48px rgba(0,0,0,0.4)',
          zIndex: 2001,
        }}
      >
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div
            style={{
              padding: theme.spacePx(5),
              borderBottom: `1px solid ${theme.tokens.color.border.subtle}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: theme.fontSizePx('xl'),
                fontWeight: theme.tokens.typography.weights.semibold,
                color: theme.tokens.color.text.primary,
              }}
            >
              Company Settings
            </h2>
            <button
              type="button"
              onClick={onClose}
              style={{
                all: 'unset',
                cursor: 'pointer',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: theme.radius('md'),
                color: theme.tokens.color.text.secondary,
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = theme.tokens.color.surface.subdued;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div
            style={{
              padding: theme.spacePx(5),
              display: 'grid',
              gap: theme.spacePx(4),
            }}
          >
            {/* Logo Upload */}
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: theme.spacePx(2),
                  fontSize: theme.fontSizePx('sm'),
                  fontWeight: theme.tokens.typography.weights.medium,
                  color: theme.tokens.color.text.primary,
                }}
              >
                Company Logo
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: theme.spacePx(3),
                }}
              >
                {logoPreview ? (
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: theme.radius('lg'),
                      border: `1px solid ${theme.tokens.color.border.subtle}`,
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: theme.tokens.color.surface.subdued,
                    }}
                  >
                    <img
                      src={logoPreview}
                      alt="Company logo"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                      }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: theme.radius('lg'),
                      border: `2px dashed ${theme.tokens.color.border.subtle}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: theme.tokens.color.text.secondary,
                      fontSize: theme.fontSizePx('xs'),
                    }}
                  >
                    No logo
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    all: 'unset',
                    cursor: 'pointer',
                    padding: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
                    borderRadius: theme.radius('lg'),
                    border: `1px solid ${theme.tokens.color.border.subtle}`,
                    backgroundColor: theme.tokens.color.surface.subdued,
                    color: theme.tokens.color.text.primary,
                    fontSize: theme.fontSizePx('sm'),
                    fontWeight: theme.tokens.typography.weights.medium,
                    transition: 'background 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme.tokens.color.surface.base;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme.tokens.color.surface.subdued;
                  }}
                >
                  Upload Logo
                </button>
              </div>
              <p
                style={{
                  marginTop: theme.spacePx(1),
                  fontSize: theme.fontSizePx('xs'),
                  color: theme.tokens.color.text.secondary,
                }}
              >
                Recommended: Square image, at least 200x200px
              </p>
            </div>

            {/* Company Name */}
            <div>
              <label
                htmlFor="company-name"
                style={{
                  display: 'block',
                  marginBottom: theme.spacePx(2),
                  fontSize: theme.fontSizePx('sm'),
                  fontWeight: theme.tokens.typography.weights.medium,
                  color: theme.tokens.color.text.primary,
                }}
              >
                Company Name *
              </label>
              <input
                id="company-name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                style={{
                  width: '100%',
                  padding: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
                  borderRadius: theme.radius('lg'),
                  border: `1px solid ${theme.tokens.color.border.subtle}`,
                  backgroundColor: theme.tokens.color.surface.subdued,
                  color: theme.tokens.color.text.primary,
                  fontSize: theme.fontSizePx('md'),
                  outline: 'none',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = theme.tokens.color.brand.primary;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = theme.tokens.color.border.subtle;
                }}
              />
            </div>

            {/* Industry */}
            <div>
              <label
                htmlFor="industry"
                style={{
                  display: 'block',
                  marginBottom: theme.spacePx(2),
                  fontSize: theme.fontSizePx('sm'),
                  fontWeight: theme.tokens.typography.weights.medium,
                  color: theme.tokens.color.text.primary,
                }}
              >
                Industry
              </label>
              <input
                id="industry"
                type="text"
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                placeholder="e.g., Transportation, Logistics"
                style={{
                  width: '100%',
                  padding: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
                  borderRadius: theme.radius('lg'),
                  border: `1px solid ${theme.tokens.color.border.subtle}`,
                  backgroundColor: theme.tokens.color.surface.subdued,
                  color: theme.tokens.color.text.primary,
                  fontSize: theme.fontSizePx('md'),
                  outline: 'none',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = theme.tokens.color.brand.primary;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = theme.tokens.color.border.subtle;
                }}
              />
            </div>

            {/* Address */}
            <div>
              <label
                htmlFor="address"
                style={{
                  display: 'block',
                  marginBottom: theme.spacePx(2),
                  fontSize: theme.fontSizePx('sm'),
                  fontWeight: theme.tokens.typography.weights.medium,
                  color: theme.tokens.color.text.primary,
                }}
              >
                Address
              </label>
              <input
                id="address"
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Street, City, State, ZIP"
                style={{
                  width: '100%',
                  padding: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
                  borderRadius: theme.radius('lg'),
                  border: `1px solid ${theme.tokens.color.border.subtle}`,
                  backgroundColor: theme.tokens.color.surface.subdued,
                  color: theme.tokens.color.text.primary,
                  fontSize: theme.fontSizePx('md'),
                  outline: 'none',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = theme.tokens.color.brand.primary;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = theme.tokens.color.border.subtle;
                }}
              />
            </div>

            {/* Phone & Email (2 columns) */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: theme.spacePx(3),
              }}
            >
              <div>
                <label
                  htmlFor="phone"
                  style={{
                    display: 'block',
                    marginBottom: theme.spacePx(2),
                    fontSize: theme.fontSizePx('sm'),
                    fontWeight: theme.tokens.typography.weights.medium,
                    color: theme.tokens.color.text.primary,
                  }}
                >
                  Phone
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+1 (555) 123-4567"
                  style={{
                    width: '100%',
                    padding: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
                    borderRadius: theme.radius('lg'),
                    border: `1px solid ${theme.tokens.color.border.subtle}`,
                    backgroundColor: theme.tokens.color.surface.subdued,
                    color: theme.tokens.color.text.primary,
                    fontSize: theme.fontSizePx('md'),
                    outline: 'none',
                    transition: 'border-color 0.15s ease',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = theme.tokens.color.brand.primary;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = theme.tokens.color.border.subtle;
                  }}
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  style={{
                    display: 'block',
                    marginBottom: theme.spacePx(2),
                    fontSize: theme.fontSizePx('sm'),
                    fontWeight: theme.tokens.typography.weights.medium,
                    color: theme.tokens.color.text.primary,
                  }}
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="contact@company.com"
                  style={{
                    width: '100%',
                    padding: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
                    borderRadius: theme.radius('lg'),
                    border: `1px solid ${theme.tokens.color.border.subtle}`,
                    backgroundColor: theme.tokens.color.surface.subdued,
                    color: theme.tokens.color.text.primary,
                    fontSize: theme.fontSizePx('md'),
                    outline: 'none',
                    transition: 'border-color 0.15s ease',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = theme.tokens.color.brand.primary;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = theme.tokens.color.border.subtle;
                  }}
                />
              </div>
            </div>

            {/* Website */}
            <div>
              <label
                htmlFor="website"
                style={{
                  display: 'block',
                  marginBottom: theme.spacePx(2),
                  fontSize: theme.fontSizePx('sm'),
                  fontWeight: theme.tokens.typography.weights.medium,
                  color: theme.tokens.color.text.primary,
                }}
              >
                Website
              </label>
              <input
                id="website"
                type="url"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                placeholder="https://www.company.com"
                style={{
                  width: '100%',
                  padding: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
                  borderRadius: theme.radius('lg'),
                  border: `1px solid ${theme.tokens.color.border.subtle}`,
                  backgroundColor: theme.tokens.color.surface.subdued,
                  color: theme.tokens.color.text.primary,
                  fontSize: theme.fontSizePx('md'),
                  outline: 'none',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = theme.tokens.color.brand.primary;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = theme.tokens.color.border.subtle;
                }}
              />
            </div>
          </div>

          {/* Footer */}
          <div
            style={{
              padding: theme.spacePx(5),
              borderTop: `1px solid ${theme.tokens.color.border.subtle}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: theme.spacePx(2),
            }}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              style={{
                all: 'unset',
                cursor: saving ? 'not-allowed' : 'pointer',
                padding: `${theme.spacePx(2)} ${theme.spacePx(4)}`,
                borderRadius: theme.radius('lg'),
                border: `1px solid ${theme.tokens.color.border.subtle}`,
                color: theme.tokens.color.text.primary,
                fontSize: theme.fontSizePx('sm'),
                fontWeight: theme.tokens.typography.weights.medium,
                opacity: saving ? 0.5 : 1,
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (!saving) {
                  e.currentTarget.style.backgroundColor = theme.tokens.color.surface.subdued;
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !formData.name}
              style={{
                all: 'unset',
                cursor: saving || !formData.name ? 'not-allowed' : 'pointer',
                padding: `${theme.spacePx(2)} ${theme.spacePx(4)}`,
                borderRadius: theme.radius('lg'),
                backgroundColor: theme.tokens.color.brand.primary,
                color: '#FFFFFF',
                fontSize: theme.fontSizePx('sm'),
                fontWeight: theme.tokens.typography.weights.semibold,
                opacity: saving || !formData.name ? 0.5 : 1,
                transition: 'opacity 0.15s ease',
              }}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}


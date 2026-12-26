import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CloudSun, Plus, Save, Trash2 } from 'lucide-react';
import { eventsApi } from '../../api/eventsApi';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { Spinner } from '../../components/ui/Spinner';
import { PageTransition } from '../../components/common/MotionPrimitives';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { CAMPUS_COORDINATES, DEFAULT_TICKET_TIERS, EVENT_CATEGORIES } from '../../utils/constants';
import { getErrorMessage, toDateTimeLocalInput } from '../../utils/formatters';
import { validateEventForm } from '../../utils/validators';

const FORM_CATEGORIES = EVENT_CATEGORIES.filter((c) => c !== 'All');

export function EventFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  useDocumentTitle(isEditing ? 'Edit Event' : 'Create Event');

  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    title: '',
    clubName: user?.clubName || '',
    category: 'Conference',
    description: '',
    date: '',
    location: '',
    coverImage: '',
    isOutdoor: false,
    latitude: '36.7118',
    longitude: '3.1828',
    tagsInput: '',
    ticketCategories: DEFAULT_TICKET_TIERS.map((t, i) => ({
      id: `new-${i}`,
      ...t,
    })),
  });

  useEffect(() => {
    if (!isEditing) return;
    let active = true;
    eventsApi
      .getById(id)
      .then((evt) => {
        if (!active) return;
        setForm({
          title: evt.title || '',
          clubName: evt.clubName || '',
          category: evt.category || 'Conference',
          description: evt.description || '',
          date: toDateTimeLocalInput(evt.date),
          location: evt.location || '',
          coverImage: evt.coverImage || '',
          isOutdoor: Boolean(evt.isOutdoor),
          latitude: String(evt.latitude ?? '36.7118'),
          longitude: String(evt.longitude ?? '3.1828'),
          tagsInput: (evt.tags || []).join(', '),
          ticketCategories: (evt.ticketCategories || []).map((c) => ({
            id: c.id,
            name: c.name,
            price: c.price,
            quota: c.quota,
            sold: c.sold || 0,
            description: c.description || '',
          })),
        });
      })
      .catch((err) => {
        toast.error(getErrorMessage(err, 'Could not load event for editing.'));
        navigate('/organizer/events');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEditing, navigate, toast]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  }

  function updateTier(index, key, value) {
    setForm((prev) => {
      const next = [...prev.ticketCategories];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, ticketCategories: next };
    });
  }

  function addTier() {
    setForm((prev) => ({
      ...prev,
      ticketCategories: [
        ...prev.ticketCategories,
        { id: `new-${Date.now()}`, name: '', price: 0, quota: 30, description: '' },
      ],
    }));
  }

  function removeTier(index) {
    if (form.ticketCategories.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      ticketCategories: prev.ticketCategories.filter((_, i) => i !== index),
    }));
  }

  function applyCampusPreset(e) {
    const preset = CAMPUS_COORDINATES.find((c) => c.label === e.target.value);
    if (!preset) return;
    setForm((prev) => ({
      ...prev,
      location: prev.location || preset.label,
      latitude: String(preset.latitude),
      longitude: String(preset.longitude),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const validation = validateEventForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      toast.warning('Please review the highlighted fields.', 'Validation error');
      return;
    }

    const payload = {
      title: form.title.trim(),
      clubName: form.clubName.trim(),
      category: form.category,
      description: form.description.trim(),
      date: new Date(form.date).toISOString(),
      location: form.location.trim(),
      coverImage: form.coverImage.trim(),
      isOutdoor: form.isOutdoor,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      tags: form.tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      ticketCategories: form.ticketCategories.map((c) => ({
        id: c.id?.startsWith('new-') ? undefined : c.id,
        name: c.name.trim(),
        price: Number(c.price) || 0,
        quota: Number(c.quota) || 1,
        description: c.description?.trim() || '',
      })),
    };

    setSubmitting(true);
    try {
      if (isEditing) {
        await eventsApi.update(id, payload);
        toast.success('Event updated successfully.', 'Saved');
      } else {
        await eventsApi.create(payload);
        toast.success('Your new campus event is live!', 'Published');
      }
      navigate('/organizer/events');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save event.'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner label="Loading event editor..." />;

  return (
    <PageTransition className="space-y-6">
      <div>
        <Link
          to="/organizer/events"
          className="inline-flex items-center gap-1.5 font-display text-xs font-bold text-navy-soft hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Events
        </Link>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-navy">
          {isEditing ? 'Edit event' : 'Create a new event'}
        </h1>
        <p className="mt-1 text-sm text-navy-soft">
          Configure event details, outdoor Open-Meteo coordinates, and ticket category quotas.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Core Details */}
        <section className="rounded-[var(--radius-card)] border border-border-warm bg-surface p-6 shadow-[var(--shadow-card)]">
          <h2 className="font-display text-lg font-extrabold text-navy">General information</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Event title"
                name="title"
                required
                placeholder="e.g. Algiers Open-Air DevFest & AI Expo"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                error={errors.title}
              />
            </div>

            <Input
              label="Club / Association"
              name="clubName"
              required
              placeholder="e.g. Micro Club USTHB"
              value={form.clubName}
              onChange={(e) => updateField('clubName', e.target.value)}
              error={errors.clubName}
            />

            <Select
              label="Category"
              name="category"
              options={FORM_CATEGORIES}
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              error={errors.category}
            />

            <Input
              label="Date & Start Time"
              type="datetime-local"
              name="date"
              required
              value={form.date}
              onChange={(e) => updateField('date', e.target.value)}
              error={errors.date}
            />

            <Input
              label="Venue / Location"
              name="location"
              required
              placeholder="e.g. USTHB Central Esplanade"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              error={errors.location}
            />

            <div className="sm:col-span-2">
              <Textarea
                label="Description"
                name="description"
                required
                rows={4}
                placeholder="Describe the program, speakers, prerequisites, and what attendees should bring..."
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                error={errors.description}
              />
            </div>

            <Input
              label="External Cover Image URL"
              name="coverImage"
              placeholder="https://images.unsplash.com/..."
              value={form.coverImage}
              onChange={(e) => updateField('coverImage', e.target.value)}
              error={errors.coverImage}
              hint="Use external image URLs (Cloudinary, Unsplash, etc.)."
            />

            <Input
              label="Tags (comma separated)"
              name="tagsInput"
              placeholder="AI, Open Air, Workshops"
              value={form.tagsInput}
              onChange={(e) => updateField('tagsInput', e.target.value)}
            />
          </div>
        </section>

        {/* Outdoor & Weather Settings */}
        <section className="rounded-[var(--radius-card)] border border-border-warm bg-surface p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-navy">
                <CloudSun className="h-5 w-5 text-pink" />
                Outdoor event &amp; live weather
              </h2>
              <p className="mt-0.5 text-xs text-navy-soft">
                Enable Open-Meteo 7-day forecast automatically on the public event page.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl bg-cream-light px-4 py-2 font-display text-xs font-bold text-navy">
              <input
                type="checkbox"
                checked={form.isOutdoor}
                onChange={(e) => updateField('isOutdoor', e.target.checked)}
                className="h-4 w-4 accent-pink"
              />
              Held outdoors
            </label>
          </div>

          {form.isOutdoor && (
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <Select
                label="Campus coordinate preset"
                name="preset"
                defaultValue=""
                onChange={applyCampusPreset}
              >
                <option value="">Choose a campus...</option>
                {CAMPUS_COORDINATES.map((c) => (
                  <option key={c.label} value={c.label}>
                    {c.label}
                  </option>
                ))}
              </Select>

              <Input
                label="Latitude"
                type="number"
                step="any"
                name="latitude"
                value={form.latitude}
                onChange={(e) => updateField('latitude', e.target.value)}
                error={errors.latitude}
              />

              <Input
                label="Longitude"
                type="number"
                step="any"
                name="longitude"
                value={form.longitude}
                onChange={(e) => updateField('longitude', e.target.value)}
                error={errors.longitude}
              />
            </div>
          )}
        </section>

        {/* Ticket Categories */}
        <section className="rounded-[var(--radius-card)] border border-border-warm bg-surface p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-navy">Ticket categories</h2>
              <p className="mt-0.5 text-xs text-navy-soft">
                Quotas are strictly enforced on the server to prevent overbooking.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={addTier}
            >
              Add category
            </Button>
          </div>

          {errors.ticketCategories && (
            <p className="mt-3 rounded-xl bg-danger-bg px-3.5 py-2 text-xs font-semibold text-danger">
              {errors.ticketCategories}
            </p>
          )}

          <div className="mt-5 space-y-3">
            {form.ticketCategories.map((tier, index) => (
              <div
                key={tier.id || index}
                className="grid gap-3 rounded-2xl border border-border-warm bg-surface-warm p-4 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-3">
                  <Input
                    label="Category name"
                    placeholder="Student"
                    value={tier.name}
                    onChange={(e) => updateTier(index, 'name', e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Price (DZD)"
                    type="number"
                    min="0"
                    value={tier.price}
                    onChange={(e) => updateTier(index, 'price', e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    label="Quota"
                    type="number"
                    min={tier.sold || 1}
                    value={tier.quota}
                    onChange={(e) => updateTier(index, 'quota', e.target.value)}
                  />
                </div>
                <div className="sm:col-span-4">
                  <Input
                    label="Short note"
                    placeholder="Who qualifies for this pass"
                    value={tier.description}
                    onChange={(e) => updateTier(index, 'description', e.target.value)}
                  />
                </div>
                <div className="flex justify-end sm:col-span-1">
                  <button
                    type="button"
                    disabled={form.ticketCategories.length <= 1 || (tier.sold || 0) > 0}
                    onClick={() => removeTier(index)}
                    title={
                      (tier.sold || 0) > 0
                        ? 'Cannot remove category with sold tickets'
                        : 'Remove category'
                    }
                    className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-danger transition hover:bg-danger-bg disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-3">
          <Link to="/organizer/events">
            <Button variant="secondary">Cancel</Button>
          </Link>
          <Button
            type="submit"
            size="lg"
            isLoading={submitting}
            leftIcon={<Save className="h-4 w-4" />}
          >
            {isEditing ? 'Save changes' : 'Publish event'}
          </Button>
        </div>
      </form>
    </PageTransition>
  );
}

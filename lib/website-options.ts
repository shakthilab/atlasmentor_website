// "Preferred Country" and "Preferred University" options for the enquiry forms,
// managed in the CRM. Public endpoints, readable from any origin.
import { CRM_API_URL } from '@/lib/crm-api';

interface Option {
  // "GE" or a university id, or NOT_DECIDED / NEED_ASSISTANCE: what the CRM expects back.
  code: string;
  name: string;
}

const UNDECIDED_UNIVERSITY: Option[] = [
  { code: 'NOT_DECIDED', name: 'Not Decided Yet' },
  { code: 'NEED_ASSISTANCE', name: 'Need Assistance in Choosing a University' },
];

const isUndecided = (code: string) => UNDECIDED_UNIVERSITY.some((o) => o.code === code);

function isOption(o: unknown): o is Option {
  const { code, name } = (o || {}) as Partial<Option>;
  return typeof code === 'string' && code !== '' && typeof name === 'string' && name.trim() !== '';
}

// One request per list and page load, shared by every form on the page.
const lists = new Map<string, Promise<Option[]>>();

// Empty on any failure, or when the list holds no real country or university.
function fetchOptions(path: string): Promise<Option[]> {
  let list = lists.get(path);
  if (!list) {
    list = fetch(`${CRM_API_URL}/api/v1/website/${path}`, { credentials: 'omit', signal: AbortSignal.timeout(8000) })
      .then(async (res) => {
        const body: unknown = res.ok ? await res.json() : null;
        const options = Array.isArray(body) ? body.filter(isOption) : [];
        return options.some((o) => !isUndecided(o.code)) ? options : [];
      })
      .catch(() => [])
      .then((options) => {
        if (options.length === 0) lists.delete(path); // let the next form try again
        return options;
      });
    lists.set(path, list);
  }
  return list;
}

function toElement({ code, name }: Option, value = name): HTMLOptionElement {
  const option = new Option(name, value);
  option.dataset.code = code;
  return option;
}

export function selectedCode(select: HTMLSelectElement | null): string {
  return select?.selectedOptions[0]?.dataset.code || '';
}

// Replaces the select's built-in options with the CRM's list. On any failure
// the built-in options stay, so the form always works.
export async function loadCountryOptions(select: HTMLSelectElement): Promise<void> {
  const countries = await fetchOptions('countries');
  if (countries.length === 0) return;
  const chosen = select.value;
  const placeholder = select.querySelector('option[value=""]');
  // "MBBS In …" values, as the Google Sheet and analytics have always had.
  const options = countries.map((c) => toElement(c, isUndecided(c.code) ? c.name : `MBBS In ${c.name}`));
  select.replaceChildren(...(placeholder ? [placeholder] : []), ...options);
  // Keep an answer picked before the list arrived.
  select.value = options.some((o) => o.value === chosen) ? chosen : '';
}

// Keeps the university select in step with the country: its universities and the
// two undecided answers, or only the same undecided answer when the visitor has
// not decided on a country. Without the CRM's list the undecided answers remain,
// so a required field never blocks the form. Returns a cleanup.
export function linkUniversityToCountry(country: HTMLSelectElement, university: HTMLSelectElement): () => void {
  let shownFor: string | null = null;

  const show = (placeholder: string | null, options: Option[], disabled = false) => {
    university.replaceChildren(
      ...(placeholder ? [new Option(placeholder, '')] : []),
      ...options.map((o) => toElement(o))
    );
    university.selectedIndex = 0;
    university.disabled = disabled;
  };

  const update = async () => {
    const code = selectedCode(country);
    if (code === shownFor) return;
    shownFor = code;
    if (!code) return show('Choose a country first', [], true);
    if (isUndecided(code)) return show(null, UNDECIDED_UNIVERSITY.filter((o) => o.code === code));
    show('Loading universities…', []); // not disabled: a disabled field could be skipped
    const universities = await fetchOptions(`universities?country=${encodeURIComponent(code)}`);
    if (shownFor !== code) return; // another country was chosen meanwhile
    show('Preferred University', universities.length > 0 ? universities : UNDECIDED_UNIVERSITY);
  };

  // A reset event comes before the fields are cleared.
  const onReset = () => setTimeout(() => { shownFor = null; update(); });
  country.addEventListener('change', update);
  country.form?.addEventListener('reset', onReset);
  update();
  return () => {
    country.removeEventListener('change', update);
    country.form?.removeEventListener('reset', onReset);
  };
}

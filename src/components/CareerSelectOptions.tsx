import React from 'react';
import { ALL_40_TECH_CAREERS, CAREER_TRACK_CATEGORIES } from '../data/techCareersCatalog';

interface CareerSelectOptionsProps {
  masterLabel: string;
  careerSuffix?: string;
}

/**
 * Shared <option>/<optgroup> list for AI Engineering Master Plan + all 40 tech careers.
 */
export const CareerSelectOptions: React.FC<CareerSelectOptionsProps> = ({
  masterLabel,
  careerSuffix = ''
}) => (
  <>
    <option value="master-ai">{masterLabel}</option>
    {CAREER_TRACK_CATEGORIES.map((cat) => (
      <optgroup key={cat} label={cat}>
        {ALL_40_TECH_CAREERS.filter((c) => c.category === cat).map((career) => (
          <option key={career.id} value={career.id}>
            #{String(career.rank).padStart(2, '0')} {career.title}
            {careerSuffix}
          </option>
        ))}
      </optgroup>
    ))}
  </>
);

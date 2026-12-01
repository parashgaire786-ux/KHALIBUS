import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getDistrictsForProvince,
  getMunicipalitiesForDistrict,
  NEPAL_PROVINCE_DIVISIONS,
} from '../src/constants/nepalAdministrativeDivisions.ts';

describe('Nepal Administrative Divisions (7 Provinces, 77 Districts, 753 Municipalities)', () => {
  it('contains all 7 provinces, 77 districts, and 753 local levels', () => {
    assert.equal(NEPAL_PROVINCE_DIVISIONS.length, 7);

    let districtCount = 0;
    let municipalityCount = 0;
    for (const prov of NEPAL_PROVINCE_DIVISIONS) {
      districtCount += prov.districts.length;
      for (const dist of prov.districts) {
        municipalityCount += dist.municipalities.length;
        assert.ok(dist.municipalities.length >= 3, `${dist.en} has municipalities`);
      }
    }

    assert.equal(districtCount, 77);
    assert.equal(municipalityCount, 753);
  });

  it('cascades districts for a province and municipalities for a district in both EN and NE', () => {
    const lumbiniDistricts = getDistrictsForProvince('Lumbini');
    assert.equal(lumbiniDistricts.length, 12);
    assert.ok(lumbiniDistricts.some((d) => d.en === 'Rupandehi' && d.ne === 'रुपन्देही'));

    const rupandehiEn = getMunicipalitiesForDistrict('Lumbini', 'Rupandehi');
    const rupandehiNe = getMunicipalitiesForDistrict('Lumbini', 'रुपन्देही');
    assert.equal(rupandehiEn.length, 16);
    assert.equal(rupandehiNe.length, 16);
    assert.ok(
      rupandehiEn.some(
        (m) =>
          m.en === 'Butwal Sub-Metropolitan City' &&
          m.ne === 'बुटवल उपमहानगरपालिका',
      ),
    );
  });
});

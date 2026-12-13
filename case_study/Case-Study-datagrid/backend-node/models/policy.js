// Maps one raw CSV row (messy headers, everything is a string) to a clean,
// typed API object. The API contract lives here, not in the CSV header names.

const toInt = (value) => (value === '' || value == null ? null : Number.parseInt(value, 10));
const toBool = (value) => value === '1';

// CSV dates are M/D/YYYY -> return ISO "YYYY-MM-DD" (unambiguous for clients).
const toIsoDate = (value) => {
  const [month, day, year] = String(value).split('/');
  if (!year) return null;
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
};

const fromCsvRow = (row) => ({
  policyId: toInt(row['Policy_id']),
  dateOfPurchase: toIsoDate(row['Date of Purchase']),
  customerId: toInt(row['Customer_id']),
  fuel: row['Fuel'],
  vehicleSegment: row['VEHICLE_SEGMENT'],
  premium: toInt(row['Premium']),
  coverage: {
    bodilyInjuryLiability: toBool(row['bodily injury liability']),
    personalInjuryProtection: toBool(row['personal injury protection']),
    propertyDamageLiability: toBool(row['property damage liability']),
    collision: toBool(row['collision']),
    comprehensive: toBool(row['comprehensive']),
  },
  customer: {
    gender: row['Customer_Gender'],
    incomeGroup: row['Customer_Income group'],
    region: row['Customer_Region'],
    married: toBool(row['Customer_Marital_status']), // assumes 1 = married
  },
});

module.exports = { fromCsvRow };

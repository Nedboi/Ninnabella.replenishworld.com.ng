<?php
/**
 * Setup script: seed countries (Ghana, Benin Republic) and their
 * states/regions/departments, plus all Nigerian states.
 *
 * Nigeria already exists (id 1, code NG) with Lagos, Abuja, Port Harcourt.
 * This script is idempotent — safe to run multiple times.
 *
 * Run from backend/backend:   php setup_countries_cities.php
 */

require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Country;
use App\Models\City;

function ensureCountry(string $code, string $title): Country
{
    $country = Country::where('code', $code)->first();
    if (!$country) {
        $country = Country::create([
            'code'      => $code,
            'active'    => true,
            'region_id' => null,
            'img'       => null,
        ]);
        $country->translations()->create(['locale' => 'en', 'title' => $title]);
        echo "Created country \"$title\" ($code) #{$country->id}\n";
    } else {
        echo "Country \"$title\" ($code) already exists #{$country->id}\n";
    }
    return $country;
}

function ensureCity(int $countryId, string $title): void
{
    $exists = City::where('country_id', $countryId)
        ->whereHas('translation', fn ($q) => $q->where('locale', 'en')->where('title', $title))
        ->first();
    if ($exists) {
        echo "  = city \"$title\" already exists #{$exists->id}\n";
        return;
    }
    $city = City::create([
        'country_id' => $countryId,
        'active'     => true,
        'region_id'  => null,
    ]);
    $city->translations()->create(['locale' => 'en', 'title' => $title]);
    echo "  + city \"$title\" created #{$city->id}\n";
}

// ---------------------------------------------------------------------------
// Nigeria (existing country id 1) — add all 36 states + FCT
// ---------------------------------------------------------------------------
$nigeria = Country::where('code', 'NG')->first() ?? ensureCountry('NG', 'Nigeria');

$nigeriaStates = [
    'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
    'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'Gombe',
    'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara',
    'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau',
    'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara', 'FCT',
];

echo "\nSeeding Nigerian states...\n";
foreach ($nigeriaStates as $state) {
    ensureCity($nigeria->id, $state);
}

// ---------------------------------------------------------------------------
// Ghana — add country + 16 regions
// ---------------------------------------------------------------------------
$ghana = ensureCountry('GH', 'Ghana');

$ghanaRegions = [
    'Ashanti', 'Bono', 'Bono East', 'Ahafo', 'Central', 'Eastern',
    'Greater Accra', 'Northern', 'Savannah', 'North East', 'Upper East',
    'Upper West', 'Volta', 'Oti', 'Western', 'Western North',
];

echo "\nSeeding Ghana regions...\n";
foreach ($ghanaRegions as $region) {
    ensureCity($ghana->id, $region);
}

// ---------------------------------------------------------------------------
// Benin Republic — add country + 12 departments
// ---------------------------------------------------------------------------
$benin = ensureCountry('BJ', 'Benin Republic');

$beninDepartments = [
    'Alibori', 'Atakora', 'Atlantique', 'Borgou', 'Collines', 'Couffo',
    'Donga', 'Littoral', 'Mono', 'Oueme', 'Plateau', 'Zou',
];

echo "\nSeeding Benin Republic departments...\n";
foreach ($beninDepartments as $dept) {
    ensureCity($benin->id, $dept);
}

echo "\nDone.\n";
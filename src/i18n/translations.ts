import type { Language } from '../types/domain';

export interface TranslationDictionary {
  nav: {
    returnTrips: string;
    vehicles: string;
    platforms: string;
    safety: string;
    joinPilot: string;
    accountCta: string;
    findRide: string;
    postSeats: string;
    howItWorks: string;
    backToSearch: string;
    menuOpen: string;
    menuClose: string;
  };
  hero: {
    regionalContext: string;
    visionTitle: string;
    visionSubtitle: string;
    marketplaceNote: string;
    primaryCta: string;
    secondaryCta: string;
    imageAlt: string;
    searchCardTitle: string;
    searchCardSubtitle: string;
    originLabel: string;
    destinationLabel: string;
    dateLabel: string;
    passengersLabel: string;
    vehicleLabel: string;
    directionOneWay: string;
    directionReturn: string;
    anyVehicle: string;
    swapLocations: string;
    previewSearchBtn: string;
    previewNoticeTitle: string;
    previewNoticeBody: string;
    closePreview: string;
    searchBtn: string;
    searchingText: string;
    resultsHeading: string;
    noMatchesText: string;
    searchErrorText: string;
    matchExactReturn: string;
    matchCorridorReturn: string;
    matchExactOutbound: string;
    matchCorridorOutbound: string;
    matchReverseOpportunity: string;
    seatsLeftLabel: string;
    farePerSeatLabel: string;
    phase5BookingNote: string;
    vehicleStatusPending: string;
    vehicleStatusVerified: string;
    driverLabel: string;
    waypointsLabel: string;
    clearSearchBtn: string;
    requestSeatBtn: string;
    closeRequestBtn: string;
    pickupPointLabel: string;
    dropoffPointLabel: string;
    seatsToRequestLabel: string;
    notesToDriverLabel: string;
    submitBookingBtn: string;
    bookingRequestedMsg: string;
    signInToBookNotice: string;
    ownTripNotice: string;
    totalEstimatedLabel: string;
    viewMapBtn: string;
    hideMapBtn: string;
    browseOpenTitle: string;
    browseOpenSubtitle: string;
    browseEmptyText: string;
    postFirstTripBtn: string;
    leavingFromPlaceholder: string;
    goingToPlaceholder: string;
    passengerUnitSingular: string;
    passengerUnitPlural: string;
    trust1Title: string;
    trust1Body: string;
    trust2Title: string;
    trust2Body: string;
    trust3Title: string;
    trust3Body: string;
    driverBannerTitle: string;
    driverBannerBody: string;
    driverBannerBtn: string;
    popularRoutesTitle: string;
    popularRoutesSubtitle: string;
  };
  corridorMap: {
    heading: string;
    distanceLabel: string;
    durationLabel: string;
    customCorridorLabel: string;
    referenceNote: string;
  };
  returnTrip: {
    sectionTitle: string;
    sectionLead: string;
    tabOutbound: string;
    tabReturn: string;
    corridorCaption: string;
    corridorDetail: string;
    imageAlt: string;
  };
  vehicles: {
    sectionTitle: string;
    sectionLead: string;
    exclusionNotice: string;
    fuelFilterLabel: string;
    allFuels: string;
    supportedFuelsLabel: string;
    sampleBrandsLabel: string;
    capacityLabel: string;
    legalGateLabel: string;
    imageAlt: string;
  };
  ecosystem: {
    sectionTitle: string;
    sectionLead: string;
    architectureNoteTitle: string;
    architectureNoteBody: string;
    capabilitiesHeading: string;
  };
  safety: {
    sectionTitle: string;
    sectionLead: string;
    verificationTitle: string;
    paymentsTitle: string;
    paymentsPolicy: string;
    legalComplianceTitle: string;
    legalComplianceBody: string;
  };
  roadmap: {
    sectionTitle: string;
    sectionLead: string;
    phasePrefix: string;
    statusCompleted: string;
    statusActive: string;
    statusUpcoming: string;
    interestTitle: string;
    interestLead: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    corridorLabel: string;
    corridorPlaceholder: string;
    roleLabel: string;
    rolePassenger: string;
    roleDriver: string;
    rolePartner: string;
    submitBtn: string;
    signInRequired: string;
    signInSaveBtn: string;
    validationError: string;
    submittedTitle: string;
    submittedBody: string;
    savedListHeading: string;
    resetForm: string;
  };
  account: {
    sectionTitle: string;
    sectionLead: string;
    signInTitle: string;
    signInBody: string;
    signInBtn: string;
    signInGoogleBtn: string;
    signInFacebookBtn: string;
    signOutBtn: string;
    signedInLabel: string;
    loadingText: string;
    tabCore: string;
    tabPassenger: string;
    tabDriver: string;
    fullNameLabel: string;
    dateOfBirthLabel: string;
    mobileLabel: string;
    mobileStatusLabel: string;
    mobilePendingLabel: string;
    mobileVerifiedLabel: string;
    mobileChangeOtpHint: string;
    languageLabel: string;
    accountTypeLabel: string;
    typePassenger: string;
    typeDriver: string;
    typeBoth: string;
    homeCityLabel: string;
    provinceLabel: string;
    districtLabel: string;
    municipalityLabel: string;
    wardNumberLabel: string;
    toleLabel: string;
    emergencyNameLabel: string;
    emergencyPhoneLabel: string;
    saveCoreBtn: string;
    coreSavedMsg: string;
    corridorLabel: string;
    seatNeedLabel: string;
    travelNotesLabel: string;
    savePassengerBtn: string;
    passengerSavedMsg: string;
    licenceNumberLabel: string;
    licenceIssuedDateLabel: string;
    licenceExpiryLabel: string;
    operatingCorridorsLabel: string;
    verificationStatusLabel: string;
    statusPendingReview: string;
    statusVerified: string;
    statusRejected: string;
    statusSuspended: string;
    verificationNotice: string;
    saveDriverBtn: string;
    driverSavedMsg: string;
    tabVehicles: string;
    tabTrips: string;
    tabBookings: string;
    tabNotifications: string;
    tabSafety: string;
    tabProfileHelp: string;
    tabAdmin: string;
    tabAdminCatalog: string;
    tabAdminDashboard: string;
    setupPhoneHint: string;
    deleteAccountTitle: string;
    deleteAccountBody: string;
    deleteAccountBtn: string;
    deleteModalTitle: string;
    deleteModalBody: string;
    deleteModalInputLabel: string;
    deleteModalConfirmBtn: string;
    deleteModalCancelBtn: string;
    deletingAccountBtn: string;
    deleteKeywordError: string;
  };
  bookings: {
    passengerHeading: string;
    passengerSubheading: string;
    driverHeading: string;
    driverSubheading: string;
    emptyPassengerBookings: string;
    emptyDriverBookings: string;
    pickupLabel: string;
    dropoffLabel: string;
    seatsLabel: string;
    totalContributionLabel: string;
    paymentPendingLabel: string;
    confirmBtn: string;
    rejectBtn: string;
    cancelBookingBtn: string;
    completeBookingBtn: string;
    openChatBtn: string;
    closeChatBtn: string;
    chatHeading: string;
    chatPlaceholder: string;
    sendMessageBtn: string;
    emptyMessages: string;
    statusRequested: string;
    statusConfirmed: string;
    statusRejected: string;
    statusCancelledPax: string;
    statusCancelledDrv: string;
    statusCompleted: string;
    passengerNameLabel: string;
    driverNameLabel: string;
    reportSafetyBtn: string;
    chooseSettlementLabel: string;
    directCashBtn: string;
    payEsewaBtn: string;
    payKhaltiBtn: string;
    payConnectIpsBtn: string;
    confirmCashReceivedBtn: string;
    paymentStatusDirectCash: string;
    paymentStatusGatewayInitiated: string;
    paymentStatusSettled: string;
    paymentCompletedWithoutGateway: string;
    onlineGatewaysDisabledNotice: string;
    gatewayDisabledBadge: string;
    merchantPendingNote: string;
    noWalletPolicyNote: string;
  };
  notifications: {
    heading: string;
    subheading: string;
    markAllReadBtn: string;
    markReadBtn: string;
    readLabel: string;
    unreadLabel: string;
    emptyNotifications: string;
    enableAlertsBtn: string;
    alertsEnabledLabel: string;
    alertsBlockedLabel: string;
  };
  driverTrips: {
    heading: string;
    subheading: string;
    noVehiclesNotice: string;
    selectVehicleLabel: string;
    tripTypeLabel: string;
    typeOutbound: string;
    typeReturn: string;
    originLabel: string;
    destinationLabel: string;
    waypointsLabel: string;
    waypointsPlaceholder: string;
    departureDateLabel: string;
    departureTimeLabel: string;
    seatsLabel: string;
    contributionLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    includeReturnLabel: string;
    returnDateLabel: string;
    returnTimeLabel: string;
    submitTripBtn: string;
    postedMsg: string;
    postedWithReturnMsg: string;
    listHeading: string;
    emptyTrips: string;
    statusOpen: string;
    statusFull: string;
    statusInProgress: string;
    statusCompleted: string;
    statusCancelled: string;
    markCompletedBtn: string;
    cancelTripBtn: string;
    linkedReturnLabel: string;
    seatsTotalUnit: string;
    vehicleTypeLabel: string;
    vehicleNameLabel: string;
    vehicleNamePlaceholder: string;
    vehiclePlateLabel: string;
    vehiclePlatePlaceholder: string;
    vehiclePhotoLabel: string;
    vehiclePhotoHint: string;
    missingVehiclePhotoError: string;
    missingVehicleFieldsError: string;
    useSavedVehicleLabel: string;
    addNewVehicleToggle: string;
    numberPlateBadgeLabel: string;
  };
  vehicleMgmt: {
    heading: string;
    subheading: string;
    needSeedNotice: string;
    categoryLabel: string;
    brandLabel: string;
    modelLabel: string;
    yearLabel: string;
    fuelLabel: string;
    regNumberLabel: string;
    colorLabel: string;
    totalSeatsLabel: string;
    availSeatsLabel: string;
    photoNotesLabel: string;
    regDocLabel: string;
    insuranceDocLabel: string;
    submitVehicleBtn: string;
    savedMsg: string;
    registeredListHeading: string;
    emptyVehicles: string;
    legalNotApprovedWarn: string;
  };
  adminCatalog: {
    heading: string;
    subheading: string;
    seedBtn: string;
    seededStatus: string;
    notSeededStatus: string;
    seedSuccess: string;
    subtabCategories: string;
    subtabBrands: string;
    subtabModels: string;
    subtabFuels: string;
    addCategoryHeading: string;
    addBrandHeading: string;
    addModelHeading: string;
    addFuelHeading: string;
    activeLabel: string;
    inactiveLabel: string;
    legalApprovedLabel: string;
    legalPendingLabel: string;
    toggleActiveBtn: string;
    toggleLegalBtn: string;
    saveItemBtn: string;
  };
  safetyReports: {
    heading: string;
    subheading: string;
    prefillBanner: string;
    clearPrefillBtn: string;
    reporterRoleLabel: string;
    rolePassenger: string;
    roleDriver: string;
    categoryLabel: string;
    catSosEmergency: string;
    catDriverConduct: string;
    catPassengerConduct: string;
    catVehicleSafety: string;
    catRouteDeviation: string;
    catOther: string;
    relatedContextLabel: string;
    relatedContextNone: string;
    locationLabel: string;
    locationPlaceholder: string;
    includeEmergencyLabel: string;
    noEmergencySavedHint: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    submitBtn: string;
    submitSosBtn: string;
    submittedMsg: string;
    listHeading: string;
    emptyReports: string;
    severityHighSos: string;
    severityStandard: string;
    statusOpen: string;
    statusInvestigating: string;
    statusResolved: string;
    statusDismissed: string;
    adminNotesLabel: string;
  };
  adminDashboard: {
    heading: string;
    subheading: string;
    refreshBtn: string;
    exportCsvBtn: string;
    loadingText: string;
    subtabVerifications: string;
    subtabSafety: string;
    subtabReports: string;
    filterAll: string;
    filterPending: string;
    filterVerified: string;
    filterFlagged: string;
    searchPlaceholder: string;
    driversHeading: string;
    vehiclesHeading: string;
    usersHeading: string;
    emptyDrivers: string;
    emptyVehicles: string;
    emptyUsers: string;
    verifyBtn: string;
    rejectBtn: string;
    suspendBtn: string;
    activateUserBtn: string;
    suspendUserBtn: string;
    accountActiveLabel: string;
    accountSuspendedLabel: string;
    safetyOpenFilter: string;
    safetyClosedFilter: string;
    emptySafetyCases: string;
    resolutionNotesLabel: string;
    resolutionNotesPlaceholder: string;
    markInvestigatingBtn: string;
    markResolvedBtn: string;
    markDismissedBtn: string;
    kpiUsers: string;
    kpiDrivers: string;
    kpiVehicles: string;
    kpiTrips: string;
    kpiBookings: string;
    kpiSafety: string;
    auditHeading: string;
    auditCollectionAll: string;
    emptyAuditLogs: string;
    colTimestamp: string;
    colAction: string;
    colTarget: string;
    colSummary: string;
    subtabReadiness: string;
    readinessHeading: string;
    readinessSubheading: string;
    runDiagnosticsBtn: string;
    apiHealthLabel: string;
    firestoreLatencyLabel: string;
    mapsConfigLabel: string;
    paymentsConfigHeading: string;
    configuredStatus: string;
    pendingCredentialsStatus: string;
    disabledOptionalStatus: string;
    uatChecklistHeading: string;
  };
  simpleGuide: {
    howTitle: string;
    howSubtitle: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    step3Title: string;
    step3Body: string;
    vehiclesTitle: string;
    vehiclesSubtitle: string;
    vehiclesExcludedNote: string;
    safetyTitle: string;
    safetySubtitle: string;
    safetyCard1Title: string;
    safetyCard1Body: string;
    safetyCard2Title: string;
    safetyCard2Body: string;
    safetyCard3Title: string;
    safetyCard3Body: string;
    returnExampleTitle: string;
    returnExampleBody: string;
  };
  onboarding: {
    title: string;
    subtitle: string;
    driverUpgradeTitle: string;
    driverUpgradeSubtitle: string;
    roleQuestion: string;
    rolePassengerTitle: string;
    rolePassengerDesc: string;
    roleDriverTitle: string;
    roleDriverDesc: string;
    roleBothTitle: string;
    roleBothDesc: string;
    profilePhotoLabel: string;
    profilePhotoHint: string;
    uploadPhotoBtn: string;
    changePhotoBtn: string;
    photoReadyLabel: string;
    licenceSectionTitle: string;
    licencePhotoLabel: string;
    licencePhotoHint: string;
    submitProfileBtn: string;
    savingText: string;
    missingProfilePhotoError: string;
    missingLicencePhotoError: string;
    missingLicenceFieldsError: string;
    publishPageTitle: string;
    publishPageSubtitle: string;
    publishSignInTitle: string;
    publishSignInBody: string;
    publishVehicleTitle: string;
    publishVehicleSubtitle: string;
    addAnotherVehicleBtn: string;
    backToTripFormBtn: string;
    stepLogin: string;
    stepDob: string;
    stepOtp: string;
    stepDetails: string;
    stepLicence: string;
    stepPhoto: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    dobTitle: string;
    dobSubtitle: string;
    dobValidationError: string;
    nextBtn: string;
    backBtn: string;
    otpTitle: string;
    otpSubtitle: string;
    sendOtpBtn: string;
    resendOtpBtn: string;
    verifyOtpBtn: string;
    otpInputLabel: string;
    otpPreviewNote: string;
    otpSmsSentNote: string;
    otpSetupTitle: string;
    otpUseTestFallbackBtn: string;
    otpVerifiedBadge: string;
    detailsTitle: string;
    detailsSubtitle: string;
    addressSectionTitle: string;
    districtPlaceholder: string;
    municipalityPlaceholder: string;
    wardPlaceholder: string;
    tolePlaceholder: string;
    missingAddressError: string;
    missingEmergencyError: string;
    licenceTitle: string;
    licenceDateOrderError: string;
    photoTitle: string;
    photoSubtitle: string;
    takePhotoBtn: string;
    uploadFilePhotoBtn: string;
    cameraCaptureBtn: string;
    cameraCancelBtn: string;
    cameraPermissionError: string;
    createProfileBtn: string;
  };
  profileDrawer: {
    cityRides: string;
    cityRidesSub: string;
    orderHistory: string;
    orderHistorySub: string;
    notifications: string;
    notificationsSub: string;
    safety: string;
    safetySub: string;
    settings: string;
    settingsSub: string;
    help: string;
    helpSub: string;
    support: string;
    supportSub: string;
    admin: string;
    adminSub: string;
    switchToDriver: string;
    switchToPassenger: string;
    currentPassengerMode: string;
    currentDriverMode: string;
    editProfile: string;
    ratingNew: string;
    ridesUnit: string;
    closeDrawer: string;
    legal: string;
    legalSub: string;
  };
  rating: {
    arrivalBannerTitle: string;
    arrivalBannerSubtitle: string;
    arrivalBannerBtn: string;
    modalTitle: string;
    modalSubtitle: string;
    arrivedSafelyQuestion: string;
    arrivedYes: string;
    arrivedIssue: string;
    starsPrompt: string;
    commentLabel: string;
    commentPlaceholder: string;
    submitBtn: string;
    submittingBtn: string;
    ratedBadgePrefix: string;
    rateNowBtn: string;
    reviewsHeading: string;
    noReviewsYet: string;
    reportIssueAfterBtn: string;
    thankYouSaved: string;
  };
  helpSupport: {
    helpTitle: string;
    helpSubtitle: string;
    supportTitle: string;
    supportSubtitle: string;
    supportFormHeading: string;
    supportSubjectPlaceholder: string;
    supportDescriptionPlaceholder: string;
    supportSubmitBtn: string;
    supportSubmittedMsg: string;
    faq1Q: string;
    faq1A: string;
    faq2Q: string;
    faq2A: string;
    faq3Q: string;
    faq3A: string;
    faq4Q: string;
    faq4A: string;
    emergencyTitle: string;
    emergencyBody: string;
    goToSafetyBtn: string;
  };
  driverWorkspace: {
    modeBadge: string;
    subtitle: string;
    switchPassengerBtn: string;
    tabPostTrip: string;
    tabRequests: string;
    tabVehicles: string;
    tabReviews: string;
    ratingSummaryLabel: string;
    completedRidesLabel: string;
    licenceStatusLabel: string;
  };
  rideFlow: {
    ridesAvailableSingular: string;
    ridesAvailablePlural: string;
    sortByHeading: string;
    sortEarliest: string;
    sortLowestPrice: string;
    sortHighestRated: string;
    sortRecommended: string;
    departureTimeHeading: string;
    timeBefore06: string;
    time06to12: string;
    time12to18: string;
    timeAfter18: string;
    trustFiltersHeading: string;
    filterVerifiedDriver: string;
    filterVerifiedVehicle: string;
    filterReturnTrips: string;
    clearFiltersBtn: string;
    prevDayBtn: string;
    nextDayBtn: string;
    allDatesBtn: string;
    todayLabel: string;
    tomorrowLabel: string;
    viewRideBtn: string;
    backToResultsBtn: string;
    backToDetailsBtn: string;
    itineraryHeading: string;
    selectPickupHeading: string;
    selectDropoffHeading: string;
    customStopHint: string;
    driverSectionHeading: string;
    driverTrustEmailPhone: string;
    driverTrustLicence: string;
    driverTrustChat: string;
    vehicleSectionHeading: string;
    plateLabel: string;
    seatsAvailabilityLabel: string;
    continueToBookBtn: string;
    checkoutHeading: string;
    checkoutSubheading: string;
    messageDriverHeading: string;
    messageDriverPlaceholder: string;
    quickMsg1: string;
    quickMsg2: string;
    quickMsg3: string;
    paymentSummaryHeading: string;
    paymentHowItWorks: string;
    priceBreakdownSeat: string;
    priceBreakdownFee: string;
    priceBreakdownTotal: string;
    freePromoLabel: string;
    confirmBookBtn: string;
    submittingBookBtn: string;
    confirmedTitle: string;
    confirmedSubtitle: string;
    nextStepsTitle: string;
    nextStep1: string;
    nextStep2: string;
    nextStep3: string;
    goToMyRidesBtn: string;
    backToSearchBtn: string;
    scamBannerTitle: string;
    scamBannerBody: string;
    scamBannerCta: string;
    yourRidesTab: string;
    driverRequestsTab: string;
    upcomingTab: string;
    pastTab: string;
    alreadyBookedBadge: string;
    viewBookingBtn: string;
    alreadyBookedNoticeTitle: string;
    alreadyBookedNoticeBody: string;
    driverPhoneLabel: string;
    passengerPhoneLabel: string;
    callNowBtn: string;
    reachedDestinationBtn: string;
    incomingForTripsHeading: string;
    noIncomingForTrips: string;
  };
  footer: {
    tagline: string;
    architectureNote: string;
    ipNotice: string;
    copyright: string;
    privacyLink: string;
    termsLink: string;
  };
  legal: {
    privacyTitle: string;
    termsTitle: string;
    subtitle: string;
    effectiveNote: string;
  };
  pwa: {
    installBtn: string;
    installShortBtn: string;
    drawerSubtitle: string;
    iosGuideTitle: string;
    iosStep1: string;
    iosStep2: string;
    browserGuideTitle: string;
    browserStep1: string;
    browserStep2: string;
    closeBtn: string;
    offlineBadge: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    nav: {
      returnTrips: 'Return Trips',
      vehicles: 'Vehicles',
      platforms: 'Platforms',
      safety: 'Safety',
      joinPilot: 'Post a Trip',
      accountCta: 'Sign In',
      findRide: 'Find a Ride',
      postSeats: 'Post a Trip',
      howItWorks: 'How It Works',
      backToSearch: 'Back to Search Rides',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
    },
    hero: {
      regionalContext: 'Nepal Intercity & Return Ride Sharing',
      visionTitle: 'Your pick of rides at low prices',
      visionSubtitle:
        'Going somewhere in Nepal? Share empty seats in cars, SUVs, vans, or two-wheelers.',
      marketplaceNote:
        'Outbound and return trips across Nepal highways.',
      primaryCta: 'Search Rides',
      secondaryCta: 'Post a Trip',
      imageAlt: 'Silver SUV cruising along a scenic Nepal Himalayan mountain highway at golden hour',
      searchCardTitle: 'Where are you going?',
      searchCardSubtitle: 'Enter your pickup city, destination, and date to see open seats.',
      originLabel: 'Leaving from',
      destinationLabel: 'Going to',
      dateLabel: 'Today / Date',
      passengersLabel: 'Passengers',
      vehicleLabel: 'Vehicle',
      directionOneWay: 'One-Way Only',
      directionReturn: 'Return & All Trips',
      anyVehicle: 'Any Small Vehicle',
      swapLocations: 'Swap origin and destination',
      previewSearchBtn: 'Search',
      previewNoticeTitle: 'Open Rides',
      previewNoticeBody:
        'Available trips posted by drivers along your Nepal highway route.',
      closePreview: 'Show all open rides',
      searchBtn: 'Search',
      searchingText: 'Finding rides...',
      resultsHeading: 'Available Rides',
      noMatchesText:
        'No rides found for this route yet. Try clearing the filter or publish your own trip if you are driving.',
      searchErrorText: 'Could not load rides right now. Please try again.',
      matchExactReturn: 'Return Trip',
      matchCorridorReturn: 'Return Trip (On Your Way)',
      matchExactOutbound: 'Direct Trip',
      matchCorridorOutbound: 'Passes Your Stop',
      matchReverseOpportunity: 'Opposite Return Trip',
      seatsLeftLabel: 'seats left',
      farePerSeatLabel: 'per seat',
      phase5BookingNote: 'Request seats and message the driver after signing in.',
      vehicleStatusPending: 'Docs under check',
      vehicleStatusVerified: 'Verified driver & vehicle',
      driverLabel: 'Driver',
      waypointsLabel: 'Stops',
      clearSearchBtn: 'Show all',
      requestSeatBtn: 'Book seat',
      closeRequestBtn: 'Cancel',
      pickupPointLabel: 'Pickup spot',
      dropoffPointLabel: 'Dropoff spot',
      seatsToRequestLabel: 'Seats',
      notesToDriverLabel: 'Note to driver (optional)',
      submitBookingBtn: 'Request to book',
      bookingRequestedMsg:
        'Request sent! Open My Rides to check driver confirmation and chat.',
      signInToBookNotice: 'Sign in to book',
      ownTripNotice: 'Your ride',
      totalEstimatedLabel: 'Total share',
      viewMapBtn: 'Route map',
      hideMapBtn: 'Hide map',
      browseOpenTitle: 'Latest rides across Nepal',
      browseOpenSubtitle: 'Pick a ride below or search your exact route above.',
      browseEmptyText: 'No rides posted right now. Driving soon? Post the first trip!',
      postFirstTripBtn: 'Post a Trip',
      leavingFromPlaceholder: 'Leaving from (e.g. Butwal)',
      goingToPlaceholder: 'Going to (e.g. Kathmandu)',
      passengerUnitSingular: 'passenger',
      passengerUnitPlural: 'passengers',
      trust1Title: 'Your pick of rides at low prices',
      trust1Body:
        'No matter where you are travelling in Nepal, share fuel costs with drivers already going your way.',
      trust2Title: 'Trust who you travel with',
      trust2Body:
        'Drivers submit their licence and bluebook details, and passenger limits follow each vehicle category.',
      trust3Title: 'Scroll, click, tap and go',
      trust3Body:
        'Request a seat in seconds, message your driver inside the app, and pay cash or online later without locked wallets.',
      driverBannerTitle: 'Driving in your car soon?',
      driverBannerBody:
        'Share your empty seats on outbound or return journeys and save on fuel costs across Nepal.',
      driverBannerBtn: 'Post a Trip',
      popularRoutesTitle: 'Where do you want to go?',
      popularRoutesSubtitle: 'Click a popular route to search open rides right away.',
    },
    corridorMap: {
      heading: 'Nepal Highway Corridor Route Preview',
      distanceLabel: 'Est. Highway',
      durationLabel: 'Est. Travel Time',
      customCorridorLabel: 'Custom Nepal Corridor',
      referenceNote: 'Corridor reference map (Google Maps live tiles activate once Maps API key is added in Secrets)',
    },
    returnTrip: {
      sectionTitle: '01. Return Trip Matching',
      sectionLead:
        'Drivers frequently complete personal or business trips with empty seats on the return leg. KHĀLI BUS highlights planned return journeys so same-direction passengers can match effortlessly.',
      tabOutbound: 'Full Outbound & Return Cycle',
      tabReturn: 'Return Corridor Mechanics',
      corridorCaption: 'Example Corridor: Butwal ↔ Kathmandu (Prithvi & East-West Highway)',
      corridorDetail:
        'A driver travels from Butwal to Kathmandu for personal work, then posts 3 empty seats for the planned return journey back to Butwal.',
      imageAlt: 'Modern compact passenger car driving along the riverside Prithvi Highway in Nepal',
    },
    vehicles: {
      sectionTitle: '02. Eligible Small Vehicle Categories',
      sectionLead:
        'Designed specifically for small vehicles commonly used across Nepal. Categories, brands, models, and fuel options are database-driven and managed by Admin without app updates.',
      exclusionNotice:
        'Policy Exclusion: Large buses, heavy trucks, and heavy commercial vehicles are excluded from the initial platform.',
      fuelFilterLabel: 'Filter by Fuel / Power Type:',
      allFuels: 'All Power Types',
      supportedFuelsLabel: 'Supported Power Types',
      sampleBrandsLabel: 'Representative Nepal Brands & Models',
      capacityLabel: 'Typical Passenger Cap',
      legalGateLabel: 'Compliance Gate',
      imageAlt: 'Modern electric hatchback car and commuter two-wheeler parked along a Kathmandu Valley overlook',
    },
    ecosystem: {
      sectionTitle: '03. Mobile & Web Platform Architecture',
      sectionLead:
        'Structured around a unified REST API and shared domain models so Android, iOS, and the Web Admin Dashboard scale cleanly across Nepal.',
      architectureNoteTitle: 'Mobile-Ready Foundation (Android & iOS)',
      architectureNoteBody:
        'All TypeScript domain schemas, bilingual Nepali/English dictionaries, and category rules created in Phase 1 mirror the API contracts planned for the mobile applications and PostgreSQL + PostGIS backend.',
      capabilitiesHeading: 'Core RFP Capabilities',
    },
    safety: {
      sectionTitle: '04. Verification, Payments & Legal Readiness',
      sectionLead:
        'Every driver, vehicle category, and payment flow follows strict verification and regulatory review before passenger booking is enabled.',
      verificationTitle: 'Safety & Verification Controls',
      paymentsTitle: 'Approved Nepal Payment Providers',
      paymentsPolicy:
        'KHĀLI BUS integrates only with approved Nepal payment providers upon merchant approval and does not operate an unauthorized wallet, stored-value facility, or unregulated escrow.',
      legalComplianceTitle: 'Category-by-Category Legal Review',
      legalComplianceBody:
        'Private cars, motorcycles, scooters, small pickups, and commercial vans carry distinct federal and provincial transport rules in Nepal. Administrators activate each category per region only after required legal and operational approvals.',
    },
    roadmap: {
      sectionTitle: '05. Seven-Phase Build Roadmap & Pilot Interest',
      sectionLead:
        'Transparent phased delivery from UI/UX foundation to database authentication, matching engine, Admin governance, and approved Nepal integrations.',
      phasePrefix: 'Phase',
      statusCompleted: 'Completed',
      statusActive: 'Current Phase',
      statusUpcoming: 'Planned',
      interestTitle: 'Express Early Pilot Interest',
      interestLead:
        'Register your Nepal corridor interest into your authenticated KHĀLI BUS account.',
      nameLabel: 'Full Name',
      namePlaceholder: 'e.g., Suman Adhikari',
      phoneLabel: 'Nepal Mobile Number',
      phonePlaceholder: '+977 98XXXXXXXX',
      corridorLabel: 'Primary City / Route Corridor',
      corridorPlaceholder: 'e.g., Butwal – Kathmandu',
      roleLabel: 'Participation Role',
      rolePassenger: 'Passenger',
      roleDriver: 'Driver / Vehicle Owner',
      rolePartner: 'Regional Partner',
      submitBtn: 'Save Pilot Interest',
      signInRequired: 'Sign in with Google to save your pilot registration securely to the database.',
      signInSaveBtn: 'Sign In with Google',
      validationError: 'Please enter your name, a valid Nepal mobile number (10 digits), and your corridor.',
      submittedTitle: 'Pilot Interest Saved',
      submittedBody:
        'Your pilot registration is securely stored in your account record and logged for Phase 3–4 corridor rollout.',
      savedListHeading: 'Your Saved Corridor Registrations',
      resetForm: 'Add Another Corridor',
    },
    account: {
      sectionTitle: 'Your Rides, Bookings & Account',
      sectionLead:
        'Sign in once to book seats, message drivers, or post empty seats in your vehicle.',
      signInTitle: 'Sign In to Book or Offer Seats',
      signInBody:
        'Use your Google account to get started. Add your Nepal phone number once, then easily book rides or share your empty seats.',
      signInBtn: 'Sign In with Google',
      signInGoogleBtn: 'Continue with Gmail / Google',
      signInFacebookBtn: 'Continue with Facebook',
      signOutBtn: 'Sign Out',
      signedInLabel: 'Signed in as',
      loadingText: 'Loading your account...',
      tabCore: 'My Details',
      tabPassenger: 'Travel Preferences',
      tabDriver: 'Driver Licence',
      fullNameLabel: 'Full Name',
      dateOfBirthLabel: 'Date of Birth',
      mobileLabel: 'Nepal Mobile Number',
      mobileStatusLabel: 'Phone',
      mobilePendingLabel: 'Pending OTP check',
      mobileVerifiedLabel: 'OTP Verified',
      mobileChangeOtpHint: 'You changed your mobile number. Verify the new number with OTP before saving.',
      languageLabel: 'Language',
      accountTypeLabel: 'I use KHĀLI BUS as',
      typePassenger: 'Passenger',
      typeDriver: 'Driver',
      typeBoth: 'Both',
      homeCityLabel: 'City / Locality',
      provinceLabel: 'Province',
      districtLabel: 'District',
      municipalityLabel: 'Municipality / Gaupalika',
      wardNumberLabel: 'Ward No.',
      toleLabel: 'Tole / Village / Chowk',
      emergencyNameLabel: 'Emergency Contact Name',
      emergencyPhoneLabel: 'Emergency Contact Phone',
      saveCoreBtn: 'Save My Details',
      coreSavedMsg: 'Your details and emergency contact are saved.',
      corridorLabel: 'Usual Travel Route',
      seatNeedLabel: 'Usual Seats Needed',
      travelNotesLabel: 'Travel Notes (Optional)',
      savePassengerBtn: 'Save Preferences',
      passengerSavedMsg: 'Travel preferences saved.',
      licenceNumberLabel: 'Driving Licence Number',
      licenceIssuedDateLabel: 'Licence Issued Date',
      licenceExpiryLabel: 'Licence Expiry Date',
      operatingCorridorsLabel: 'Routes You Usually Drive',
      verificationStatusLabel: 'Verification Status',
      statusPendingReview: 'Pending Review',
      statusVerified: 'Verified',
      statusRejected: 'Needs Correction',
      statusSuspended: 'Suspended',
      verificationNotice:
        'Your licence and vehicle details are checked by the KHĀLI BUS team for passenger safety.',
      saveDriverBtn: 'Save Licence Details',
      driverSavedMsg: 'Licence details saved.',
      tabVehicles: 'My Vehicles',
      tabTrips: 'Post a Trip',
      tabBookings: 'Bookings',
      tabNotifications: 'Alerts',
      tabSafety: 'Safety & SOS',
      tabProfileHelp: 'Profile & Help',
      tabAdmin: 'Admin',
      tabAdminCatalog: 'Vehicle Catalog',
      tabAdminDashboard: 'Admin & Readiness',
      setupPhoneHint:
        'Quick step: Save your name, Nepal mobile number, and address below so drivers and passengers can contact you.',
      deleteAccountTitle: 'Delete Account & Personal Data',
      deleteAccountBody:
        'Permanently delete your KHĀLI BUS profile, saved passenger preferences, and driver licence record. This action cannot be undone.',
      deleteAccountBtn: 'Delete My Account',
      deleteModalTitle: 'Confirm Permanent Account Deletion',
      deleteModalBody:
        'All your account data, profile photo, and driver profile will be permanently deleted from KHĀLI BUS. Type DELETE below to confirm.',
      deleteModalInputLabel: 'Type DELETE to confirm',
      deleteModalConfirmBtn: 'Delete Account Permanently',
      deleteModalCancelBtn: 'Keep Account',
      deletingAccountBtn: 'Deleting account...',
      deleteKeywordError: 'Please type DELETE in capital letters to confirm.',
    },
    bookings: {
      passengerHeading: 'Your Passenger Booking Requests',
      passengerSubheading:
        'Track real-time confirmation status, coordinate exact pickup stops with the driver, or cancel if plans change.',
      driverHeading: 'Incoming Seat Requests for Your Trips',
      driverSubheading:
        'Confirming a request atomically deducts remaining trip seats; cancelling restores them automatically.',
      emptyPassengerBookings: 'You have not requested any seats yet. Search open trips above to book.',
      emptyDriverBookings: 'No passengers have requested seats on your trips yet.',
      pickupLabel: 'Pickup',
      dropoffLabel: 'Drop-off',
      seatsLabel: 'Seats',
      totalContributionLabel: 'Cost Share',
      paymentPendingLabel: 'No Online Payment Yet (Optional — Test Bookings Ready)',
      confirmBtn: 'Confirm Seats',
      rejectBtn: 'Decline',
      cancelBookingBtn: 'Cancel Booking',
      completeBookingBtn: 'Mark Completed',
      openChatBtn: 'Pickup Messages',
      closeChatBtn: 'Hide Messages',
      chatHeading: 'In-App Pickup Coordination',
      chatPlaceholder: 'Write pickup landmark or timing note (max 300 chars)...',
      sendMessageBtn: 'Send',
      emptyMessages: 'No messages yet. Coordinate exact boarding location here.',
      statusRequested: 'Awaiting Driver Confirmation',
      statusConfirmed: 'Confirmed',
      statusRejected: 'Declined by Driver',
      statusCancelledPax: 'Cancelled by Passenger',
      statusCancelledDrv: 'Cancelled by Driver',
      statusCompleted: 'Completed',
      passengerNameLabel: 'Passenger',
      driverNameLabel: 'Driver',
      reportSafetyBtn: 'Report Safety / SOS',
      chooseSettlementLabel: 'Settlement & Test Booking Options:',
      directCashBtn: 'Continue Without Online Payment (Direct / Test)',
      payEsewaBtn: 'Pay via eSewa',
      payKhaltiBtn: 'Pay via Khalti',
      payConnectIpsBtn: 'Pay via ConnectIPS',
      confirmCashReceivedBtn: 'Confirm Cash Received',
      paymentStatusDirectCash: 'Direct Cash / No Online Payment Agreed',
      paymentStatusGatewayInitiated: 'Gateway Payment Initiated',
      paymentStatusSettled: 'Cost-Share Settled & Verified',
      paymentCompletedWithoutGateway: 'Completed Without Online Payment (Test / Direct)',
      onlineGatewaysDisabledNotice:
        'Online payments (eSewa, Khalti, ConnectIPS) are disabled until valid sandbox or merchant credentials are provided. Complete test bookings without payment.',
      gatewayDisabledBadge: 'Disabled',
      merchantPendingNote: 'Merchant credentials optional in development.',
      noWalletPolicyNote: 'No platform wallet or unregulated escrow — approved Nepal providers or direct settlement only.',
    },
    notifications: {
      heading: 'Real-Time Booking & Trip Notifications',
      subheading:
        'Live updates whenever passengers request seats or drivers confirm, decline, or update a booking.',
      markAllReadBtn: 'Mark All as Read',
      markReadBtn: 'Mark Read',
      readLabel: 'Read',
      unreadLabel: 'Unread',
      emptyNotifications: 'No notifications yet. Activity from trip requests and bookings will appear here live.',
      enableAlertsBtn: 'Enable Browser Alerts',
      alertsEnabledLabel: 'Browser Alerts Enabled',
      alertsBlockedLabel: 'Browser Alerts Blocked in Browser Settings',
    },
    driverTrips: {
      heading: 'Post a Driver Journey or Return Trip',
      subheading:
        'Share empty seats on an upcoming outbound trip or a planned Return Trip back to your home city. Seat count is capped by your registered vehicle limit.',
      noVehiclesNotice:
        'Please register at least one vehicle in the My Vehicles tab before posting a journey.',
      selectVehicleLabel: 'Registered Vehicle',
      tripTypeLabel: 'Journey Type',
      typeOutbound: 'Outbound Trip',
      typeReturn: 'Planned Return Trip',
      originLabel: 'Starting City / Point',
      destinationLabel: 'Destination City / Point',
      waypointsLabel: 'Intermediate Stops / Waypoints (comma separated)',
      waypointsPlaceholder: 'e.g., Mugling, Kurintar, Malekhu',
      departureDateLabel: 'Departure Date',
      departureTimeLabel: 'Departure Time',
      seatsLabel: 'Available Empty Seats',
      contributionLabel: 'Cost-Sharing Contribution (NPR / seat)',
      notesLabel: 'Pickup & Luggage Notes (Optional)',
      notesPlaceholder: 'e.g., Pickup near Kalanki Chowk, small cabin bag allowed',
      includeReturnLabel: 'Also post planned Return Trip (reverses origin, destination & stops automatically)',
      returnDateLabel: 'Return Departure Date',
      returnTimeLabel: 'Return Departure Time',
      submitTripBtn: 'Publish Journey',
      postedMsg: 'Journey published to the live search index.',
      postedWithReturnMsg: 'Outbound journey and linked Return Trip published atomically.',
      listHeading: 'Your Posted Journeys & Return Trips',
      emptyTrips: 'You have not posted any trips yet.',
      statusOpen: 'Open',
      statusFull: 'Full',
      statusInProgress: 'In Progress',
      statusCompleted: 'Completed',
      statusCancelled: 'Cancelled',
      markCompletedBtn: 'Mark Completed',
      cancelTripBtn: 'Cancel Trip',
      linkedReturnLabel: 'Linked Return Cycle',
      seatsTotalUnit: 'seats',
      vehicleTypeLabel: 'Which Vehicle Type?',
      vehicleNameLabel: 'Vehicle Name / Model',
      vehicleNamePlaceholder: 'e.g., White Suzuki Swift / Scorpio',
      vehiclePlateLabel: 'Vehicle Number Plate',
      vehiclePlatePlaceholder: 'e.g., Ba 12 Cha 4567',
      vehiclePhotoLabel: 'Vehicle Photo with Number Plate (Required)',
      vehiclePhotoHint: 'Upload a clear front/rear photo showing the vehicle and its number plate.',
      missingVehiclePhotoError: 'Please upload a photo of your vehicle clearly showing the number plate.',
      missingVehicleFieldsError: 'Please enter your vehicle model and number plate.',
      useSavedVehicleLabel: 'Choose Saved Vehicle or Enter Vehicle',
      addNewVehicleToggle: '+ Use a different vehicle for this trip',
      numberPlateBadgeLabel: 'Plate',
    },
    vehicleMgmt: {
      heading: 'Add Your Vehicle',
      subheading:
        'Pick your vehicle type, brand, model, and fuel. Passenger seats cannot be more than the vehicle limit.',
      needSeedNotice:
        'Vehicle options are still being set up by an admin. Please check back shortly.',
      categoryLabel: 'Vehicle Type',
      brandLabel: 'Brand',
      modelLabel: 'Model',
      yearLabel: 'Model Year',
      fuelLabel: 'Fuel / Power',
      regNumberLabel: 'Number Plate',
      colorLabel: 'Color',
      totalSeatsLabel: 'Total Seats (including driver)',
      availSeatsLabel: 'Empty Seats for Passengers',
      photoNotesLabel: 'Vehicle Photo Notes / Description',
      regDocLabel: 'Bluebook Number / Reference',
      insuranceDocLabel: 'Insurance / Permit Reference',
      submitVehicleBtn: 'Save Vehicle',
      savedMsg: 'Vehicle saved! It is now waiting for a quick admin check.',
      registeredListHeading: 'Your Saved Vehicles',
      emptyVehicles: 'You have not added any vehicles yet.',
      legalNotApprovedWarn:
        'Note: This vehicle type is still waiting for regional approval, but you can save its details now.',
    },
    adminCatalog: {
      heading: 'Dynamic Vehicle Catalog Management',
      subheading:
        'Add, edit, activate, or deactivate vehicle categories, brands, models, fuel types, and regional legal gates without app updates.',
      seedBtn: 'Initialize RFP Catalog in Firestore',
      seededStatus: 'Firestore Catalog Active',
      notSeededStatus: 'Database Catalog Not Initialized Yet',
      seedSuccess: 'RFP baseline categories, fuel types, brands, and models saved to Firestore.',
      subtabCategories: 'Categories & Regions',
      subtabBrands: 'Brands',
      subtabModels: 'Models',
      subtabFuels: 'Fuel / Power Types',
      addCategoryHeading: 'Add New Small Vehicle Category',
      addBrandHeading: 'Add New Vehicle Brand',
      addModelHeading: 'Add New Vehicle Model',
      addFuelHeading: 'Add New Fuel / Power Type',
      activeLabel: 'Active',
      inactiveLabel: 'Inactive',
      legalApprovedLabel: 'Legally Approved',
      legalPendingLabel: 'Legal Approval Pending',
      toggleActiveBtn: 'Toggle Active',
      toggleLegalBtn: 'Toggle Legal Approval',
      saveItemBtn: 'Add to Database',
    },
    safetyReports: {
      heading: 'Safety Incident Reporting & SOS Escalation',
      subheading:
        'Flag urgent SOS travel emergencies, vehicle safety concerns, route deviations, or conduct issues directly to KHĀLI BUS Administrators.',
      prefillBanner: 'Pre-linked to your selected booking / trip context.',
      clearPrefillBtn: 'Clear link',
      reporterRoleLabel: 'Reporting As',
      rolePassenger: 'Passenger',
      roleDriver: 'Driver',
      categoryLabel: 'Report Category',
      catSosEmergency: 'SOS Travel Emergency',
      catDriverConduct: 'Driver Conduct',
      catPassengerConduct: 'Passenger Conduct',
      catVehicleSafety: 'Vehicle Safety Concern',
      catRouteDeviation: 'Route Deviation',
      catOther: 'Other Safety Issue',
      relatedContextLabel: 'Related Trip or Booking (Optional)',
      relatedContextNone: 'General report (not tied to a specific booking)',
      locationLabel: 'Current Highway / Landmark Note',
      locationPlaceholder: 'e.g., Prithvi Highway near Mugling bridge',
      includeEmergencyLabel: 'Attach my saved Emergency Contact to this report',
      noEmergencySavedHint: 'Add an Emergency Contact in Core Account & Safety to attach it automatically.',
      descriptionLabel: 'Incident Description (10–500 chars)',
      descriptionPlaceholder: 'Describe what happened, timing, or immediate assistance needed...',
      submitBtn: 'Submit Safety Report',
      submitSosBtn: 'Send Urgent SOS Alert',
      submittedMsg: 'Safety report recorded and logged for Admin review.',
      listHeading: 'Your Submitted Safety & SOS Reports',
      emptyReports: 'You have not filed any safety reports or SOS alerts.',
      severityHighSos: 'HIGH PRIORITY SOS',
      severityStandard: 'Standard Review',
      statusOpen: 'Open',
      statusInvestigating: 'Under Admin Investigation',
      statusResolved: 'Resolved',
      statusDismissed: 'Dismissed',
      adminNotesLabel: 'Admin Resolution Note',
    },
    adminDashboard: {
      heading: 'Admin Governance, Verification & Safety Console',
      subheading:
        'Review driver licences and vehicle documents, resolve live SOS and safety cases, inspect real-time metrics, and export governance audit records.',
      refreshBtn: 'Refresh Data',
      exportCsvBtn: 'Download CSV',
      loadingText: 'Loading live Firestore platform records...',
      subtabVerifications: 'Verifications & Users',
      subtabSafety: 'Safety & SOS Cases',
      subtabReports: 'Platform Reports & Audit Logs',
      filterAll: 'All',
      filterPending: 'Pending Review',
      filterVerified: 'Verified',
      filterFlagged: 'Rejected / Suspended',
      searchPlaceholder: 'Search name, email, city, licence, or plate...',
      driversHeading: 'Driver Licence Verification Queue',
      vehiclesHeading: 'Registered Vehicle Verification Queue',
      usersHeading: 'Platform Accounts',
      emptyDrivers: 'No driver profiles match the active filter.',
      emptyVehicles: 'No registered vehicles match the active filter.',
      emptyUsers: 'No user accounts match the active search.',
      verifyBtn: 'Verify',
      rejectBtn: 'Reject',
      suspendBtn: 'Suspend',
      activateUserBtn: 'Activate',
      suspendUserBtn: 'Suspend Account',
      accountActiveLabel: 'Active',
      accountSuspendedLabel: 'Suspended',
      safetyOpenFilter: 'Open & Investigating',
      safetyClosedFilter: 'Resolved & Dismissed',
      emptySafetyCases: 'No safety reports match the selected filter.',
      resolutionNotesLabel: 'Admin Investigation / Resolution Notes',
      resolutionNotesPlaceholder: 'Document verification outcome, follow-up action, or reason (max 300 chars)...',
      markInvestigatingBtn: 'Mark Investigating',
      markResolvedBtn: 'Resolve Case',
      markDismissedBtn: 'Dismiss',
      kpiUsers: 'Registered Users',
      kpiDrivers: 'Drivers (Verified / Pending)',
      kpiVehicles: 'Vehicles (Verified / Pending)',
      kpiTrips: 'Open Trips (Return Match)',
      kpiBookings: 'Bookings (Confirmed+)',
      kpiSafety: 'Open Safety / SOS',
      auditHeading: 'Governance Audit Log',
      auditCollectionAll: 'All Collections',
      emptyAuditLogs: 'No audit log entries match the current filter.',
      colTimestamp: 'Timestamp',
      colAction: 'Action',
      colTarget: 'Collection / Target',
      colSummary: 'Summary',
      subtabReadiness: 'Readiness & Integrations',
      readinessHeading: 'Phase 7 System Readiness, Payment Gateways & UAT Checks',
      readinessSubheading:
        'Live inspection of backend health, Firestore latency, Google Maps key status, and approved Nepal payment merchant credentials.',
      runDiagnosticsBtn: 'Run Live Check',
      apiHealthLabel: 'Express Backend API (/api/health)',
      firestoreLatencyLabel: 'Firestore Live Read Latency',
      mapsConfigLabel: 'Google Maps API Key (VITE_GOOGLE_MAPS_API_KEY)',
      paymentsConfigHeading: 'Approved Nepal Payment Providers (Server Environment)',
      configuredStatus: 'Configured',
      pendingCredentialsStatus: 'Pending Merchant Credentials',
      disabledOptionalStatus: 'Disabled (Optional in Dev)',
      uatChecklistHeading: 'Production & Automated Test Readiness',
    },
    simpleGuide: {
      howTitle: 'How KHĀLI BUS Works (3 Easy Steps)',
      howSubtitle:
        'Whether you need a seat between cities or you are driving back with empty seats, it takes less than a minute.',
      step1Title: '1. Search or Post a Route',
      step1Body:
        'Passengers search where they want to go. Drivers going to another city—or returning home empty—post their open seats and fare.',
      step2Title: '2. Book Seats & Chat',
      step2Body:
        'Send a seat request in one click. Once the driver confirms, message each other inside the app to agree on the exact pickup chowk.',
      step3Title: '3. Travel & Share Cost',
      step3Body:
        'Ride together safely and settle the shared fuel cost directly in cash (or online gateways once activated).',
      vehiclesTitle: 'Supported Vehicles in Nepal',
      vehiclesSubtitle:
        'Only everyday small vehicles are included so rides stay personal, quick, and comfortable.',
      vehiclesExcludedNote:
        'Note: Large highway buses and heavy cargo trucks are not part of KHĀLI BUS.',
      safetyTitle: 'Simple Rules for Safe Travel',
      safetySubtitle:
        'Built for real intercity and local trips across Nepal with practical safety checks.',
      safetyCard1Title: 'Driver & Vehicle Checks',
      safetyCard1Body:
        'Drivers submit their licence and vehicle bluebook details for review, and passenger seats can never exceed legal vehicle capacity.',
      safetyCard2Title: 'Emergency Contact & SOS',
      safetyCard2Body:
        'Save a trusted family contact in your profile and send an instant SOS or safety report from any active booking.',
      safetyCard3Title: 'No Wallet Lock-In',
      safetyCard3Body:
        'During testing and direct travel, complete bookings without online payment and settle directly with the driver.',
      returnExampleTitle: 'Returning Home Empty? Share Your Return Ride',
      returnExampleBody:
        'For example, if you drove from Butwal to Kathmandu for work and are driving back alone, post your 3 empty seats so passengers heading to Mugling, Narayanghat, or Butwal can ride with you.',
    },
    onboarding: {
      title: 'Complete Your Profile',
      subtitle:
        'Before using KHĀLI BUS, tell us your details, upload your profile photo, and choose whether you are riding as a passenger or driving.',
      driverUpgradeTitle: 'Driver Verification Required to Post Trips',
      driverUpgradeSubtitle:
        'Upload your profile photo and driving licence photo once so passengers know who they are travelling with.',
      roleQuestion: 'How will you use KHĀLI BUS?',
      rolePassengerTitle: 'Passenger',
      rolePassengerDesc: 'I want to find rides and book seats.',
      roleDriverTitle: 'Driver',
      roleDriverDesc: 'I drive a vehicle and want to post trips.',
      roleBothTitle: 'Both',
      roleBothDesc: 'I want to book rides and also post trips.',
      profilePhotoLabel: 'Profile Photo (Required)',
      profilePhotoHint: 'Upload a clear face photo (JPG or PNG).',
      uploadPhotoBtn: 'Choose Photo',
      changePhotoBtn: 'Change Photo',
      photoReadyLabel: 'Photo attached',
      licenceSectionTitle: 'Driving Licence Details (Required for Drivers)',
      licencePhotoLabel: 'Driving Licence Photo (Required)',
      licencePhotoHint: 'Upload a clear photo of your valid Nepal driving licence.',
      submitProfileBtn: 'Save Profile & Continue',
      savingText: 'Saving...',
      missingProfilePhotoError: 'Please upload your profile photo to continue.',
      missingLicencePhotoError: 'Please upload your driving licence photo to post as a driver.',
      missingLicenceFieldsError: 'Please enter your driving licence number, expiry date, and main route.',
      publishPageTitle: 'Post Your Trip',
      publishPageSubtitle:
        'Enter where you are driving, when you leave, how many seats are open, and the fare per seat.',
      publishSignInTitle: 'Sign in with Gmail to Post Your Trip',
      publishSignInBody:
        'Use your Gmail account to verify your profile and share your empty seats with passengers across Nepal.',
      publishVehicleTitle: 'Add Your Vehicle First',
      publishVehicleSubtitle:
        'Save your vehicle details once so passengers see what car, SUV, van, or bike they will travel in.',
      addAnotherVehicleBtn: '+ Add another vehicle',
      backToTripFormBtn: '← Back to Post a Trip',
      stepLogin: 'Verify Login',
      stepDob: 'Birth Date',
      stepOtp: 'Mobile OTP',
      stepDetails: 'Full Details',
      stepLicence: 'Licence',
      stepPhoto: 'Profile Photo',
      welcomeTitle: 'Welcome to KHĀLI BUS Nepal',
      welcomeSubtitle:
        'Sign in securely with Gmail or Facebook, then verify your mobile number and profile details to unlock the app.',
      dobTitle: 'Enter Your Date of Birth',
      dobSubtitle: 'Press Enter or click Next after picking your date of birth.',
      dobValidationError: 'Please enter a valid date of birth (must be at least 16 years old, or 18+ to register as a driver).',
      nextBtn: 'Continue',
      backBtn: 'Back',
      otpTitle: 'Verify Nepal Mobile Number',
      otpSubtitle: 'Enter your 10-digit Nepal mobile number to receive a 6-digit OTP verification code.',
      sendOtpBtn: 'Send OTP',
      resendOtpBtn: 'Resend OTP',
      verifyOtpBtn: 'Verify OTP',
      otpInputLabel: 'Enter 6-digit OTP Code',
      otpPreviewNote: 'Dev Test OTP (no SMS sent):',
      otpSmsSentNote: '6-digit SMS verification code sent directly to your phone:',
      otpSetupTitle: 'Real SMS OTP Setup Needed',
      otpUseTestFallbackBtn: 'Use Dev Test OTP (Preview Only)',
      otpVerifiedBadge: 'Mobile Verified via OTP',
      detailsTitle: 'Your Role, Details & Full Home Address',
      detailsSubtitle: 'All fields below are required so drivers and passengers can trust each other.',
      addressSectionTitle: 'Permanent / Current Address (Full Details)',
      districtPlaceholder: 'e.g., Rupandehi',
      municipalityPlaceholder: 'e.g., Butwal Sub-Metropolitan',
      wardPlaceholder: 'e.g., 11',
      tolePlaceholder: 'e.g., Kalikanagar Tole',
      missingAddressError: 'Please fill in your province, district, municipality/gaupalika, ward number, and tole.',
      missingEmergencyError: 'Please provide an emergency contact name and valid Nepal phone number.',
      licenceTitle: 'Driver Licence Details & Photo',
      licenceDateOrderError: 'Licence expiry date must be after the issued date.',
      photoTitle: 'Add Your Profile Photo',
      photoSubtitle: 'Take a live photo with your camera or upload one from your device to unlock KHĀLI BUS.',
      takePhotoBtn: 'Take Live Photo',
      uploadFilePhotoBtn: 'Upload Photo',
      cameraCaptureBtn: 'Capture Photo',
      cameraCancelBtn: 'Cancel Camera',
      cameraPermissionError: 'Camera access was not available. You can upload a clear photo from your device instead.',
      createProfileBtn: 'Create Profile & Open App',
    },
    profileDrawer: {
      cityRides: 'City Rides',
      cityRidesSub: 'Search highway & return trips',
      orderHistory: 'Order History',
      orderHistorySub: 'Your bookings & completed trips',
      notifications: 'Notifications',
      notificationsSub: 'Booking & arrival updates',
      safety: 'Safety',
      safetySub: 'SOS alerts & emergency contacts',
      settings: 'Settings',
      settingsSub: 'Profile, phone OTP, licence & language',
      help: 'Help',
      helpSub: 'How KHĀLI BUS works & FAQ',
      support: 'Support',
      supportSub: 'Message KHĀLI BUS support team',
      admin: 'Admin Console',
      adminSub: 'Verifications, catalog & safety cases',
      switchToDriver: 'Driver Mode',
      switchToPassenger: 'Passenger Mode',
      currentPassengerMode: 'Passenger Mode Active',
      currentDriverMode: 'Driver Mode Active',
      editProfile: 'Edit Profile',
      ratingNew: 'New Driver',
      ridesUnit: 'rides',
      closeDrawer: 'Close profile menu',
      legal: 'Privacy & Terms',
      legalSub: 'Privacy policy, terms & account deletion',
    },
    rating: {
      arrivalBannerTitle: 'Did you arrive safely at your destination?',
      arrivalBannerSubtitle: 'Confirm your safe arrival and rate your driver to help fellow Nepal travellers.',
      arrivalBannerBtn: 'Confirm & Rate Driver',
      modalTitle: 'Confirm Arrival & Rate Driver',
      modalSubtitle: 'Your honest rating stays on the driver profile and helps keep KHĀLI BUS trustworthy.',
      arrivedSafelyQuestion: 'Did you reach your destination safely?',
      arrivedYes: 'Yes, arrived safely',
      arrivedIssue: 'Had a safety / trip issue',
      starsPrompt: 'How many stars would you give this driver?',
      commentLabel: 'Short Review (Optional)',
      commentPlaceholder: 'e.g., Safe driving, on-time pickup, clean car...',
      submitBtn: 'Submit Rating',
      submittingBtn: 'Saving rating...',
      ratedBadgePrefix: 'Rated',
      rateNowBtn: 'Rate Driver ★',
      reviewsHeading: 'Passenger Star Ratings & Reviews',
      noReviewsYet: 'No passenger reviews yet. Completed rides rated by passengers appear here.',
      reportIssueAfterBtn: 'Report an Issue / SOS',
      thankYouSaved: 'Thank you! Your arrival confirmation and star rating have been saved.',
    },
    helpSupport: {
      helpTitle: 'Help & Guide',
      helpSubtitle: 'Simple answers for passengers and drivers across Nepal.',
      supportTitle: 'KHĀLI BUS Support',
      supportSubtitle: 'Need help with a booking, driver verification, or mobile number? Send a direct support message.',
      supportFormHeading: 'Send a Support Message',
      supportSubjectPlaceholder: 'Topic (e.g., Driver verification, Trip issue, OTP help)',
      supportDescriptionPlaceholder: 'Describe how our team can help you (at least 10 characters)...',
      supportSubmitBtn: 'Send to Support',
      supportSubmittedMsg: 'Your support request has been received by the KHĀLI BUS team.',
      faq1Q: 'How does KHĀLI BUS always open?',
      faq1A: 'The app opens in Passenger Mode so you can search rides immediately. Open your Profile menu anytime and tap Driver Mode to post trips.',
      faq2Q: 'What do I need before posting a trip as a Driver?',
      faq2A: 'Drivers upload their profile photo, Nepal driving licence photo & dates, and a clear photo of their vehicle showing the number plate.',
      faq3Q: 'How do driver star ratings work?',
      faq3A: 'Once a trip is marked completed, the passenger gets a notification asking if they arrived safely and can give 1 to 5 stars. That rating appears on the driver profile.',
      faq4Q: 'Do I have to pay online right now?',
      faq4A: 'No. Online payment gateways (eSewa, Khalti, ConnectIPS) are optional during testing. Complete bookings without online payment and settle directly.',
      emergencyTitle: 'Need Immediate Travel Safety Assistance?',
      emergencyBody: 'For urgent highway safety concerns or SOS alerts tied to a ride, use the Safety & SOS page immediately.',
      goToSafetyBtn: 'Open Safety & SOS',
    },
    driverWorkspace: {
      modeBadge: 'Driver Mode',
      subtitle: 'Post outbound or return trips, upload your vehicle number plate photo, and confirm passenger seat requests.',
      switchPassengerBtn: 'Switch to Passenger Mode',
      tabPostTrip: 'Post a Trip',
      tabRequests: 'Seat Requests',
      tabVehicles: 'My Vehicles',
      tabReviews: 'My Star Ratings',
      ratingSummaryLabel: 'Driver Rating',
      completedRidesLabel: 'Rated Rides',
      licenceStatusLabel: 'Licence',
    },
    rideFlow: {
      ridesAvailableSingular: 'ride available',
      ridesAvailablePlural: 'rides available',
      sortByHeading: 'Sort by',
      sortEarliest: 'Earliest departure',
      sortLowestPrice: 'Lowest price',
      sortHighestRated: 'Highest rated driver',
      sortRecommended: 'Recommended',
      departureTimeHeading: 'Departure time',
      timeBefore06: 'Before 06:00',
      time06to12: '06:00 - 12:00',
      time12to18: '12:01 - 18:00',
      timeAfter18: 'After 18:00',
      trustFiltersHeading: 'Trust & trip type',
      filterVerifiedDriver: 'Verified driver only',
      filterVerifiedVehicle: 'Verified vehicle only',
      filterReturnTrips: 'Return trips only',
      clearFiltersBtn: 'Clear all',
      prevDayBtn: 'Previous day',
      nextDayBtn: 'Next day',
      allDatesBtn: 'All dates',
      todayLabel: 'Today',
      tomorrowLabel: 'Tomorrow',
      viewRideBtn: 'View & Book',
      backToResultsBtn: '← Back to rides',
      backToDetailsBtn: '← Back to ride details',
      itineraryHeading: 'Journey & Stops',
      selectPickupHeading: 'Pick-up point',
      selectDropoffHeading: 'Drop-off point',
      customStopHint: 'Tap a route stop or type your exact chowk / landmark',
      driverSectionHeading: 'Your Driver',
      driverTrustEmailPhone: 'Verified email & Nepal mobile OTP',
      driverTrustLicence: 'Driving licence & identity submitted',
      driverTrustChat: 'Direct in-app pickup chat after request',
      vehicleSectionHeading: 'Vehicle & Number Plate',
      plateLabel: 'Number Plate',
      seatsAvailabilityLabel: 'seats available for passengers',
      continueToBookBtn: 'Continue',
      checkoutHeading: 'Check your booking details',
      checkoutSubheading: 'Confirm your seats, pickup spot, and send a note to your driver before booking.',
      messageDriverHeading: 'Send a message to your driver (optional)',
      messageDriverPlaceholder: 'e.g., Hi! I will wait near Traffic Chowk with 1 small backpack.',
      quickMsg1: 'I will wait at the main chowk.',
      quickMsg2: 'Travelling light with 1 small bag.',
      quickMsg3: 'Will arrive 10 minutes before departure.',
      paymentSummaryHeading: 'Price breakdown & payment',
      paymentHowItWorks: 'No hidden wallet lock: pay via Direct Cash or eSewa / Khalti / ConnectIPS once the driver confirms.',
      priceBreakdownSeat: 'Seat fare',
      priceBreakdownFee: 'Platform service fee',
      priceBreakdownTotal: 'Total',
      freePromoLabel: 'Free (Launch offer)',
      confirmBookBtn: 'Book seat',
      submittingBookBtn: 'Sending booking request...',
      confirmedTitle: 'Booking request sent!',
      confirmedSubtitle: 'Your seat request has been sent to the driver for confirmation.',
      nextStepsTitle: 'What happens next',
      nextStep1: 'The driver receives an instant alert and confirms your seat.',
      nextStep2: 'Chat with the driver inside My Rides to coordinate your exact chowk.',
      nextStep3: 'Pay directly in cash on pickup or via eSewa / Khalti / ConnectIPS.',
      goToMyRidesBtn: 'Go to My Rides & Chat',
      backToSearchBtn: 'Search more rides',
      scamBannerTitle: 'Help us keep you safe from scams',
      scamBannerBody: 'At KHĀLI BUS, keep pickup chats inside the app and never send advance deposits to strangers outside verified booking confirmation.',
      scamBannerCta: 'Read safety guidelines',
      yourRidesTab: 'My Passenger Rides',
      driverRequestsTab: 'Driver Ride Requests',
      upcomingTab: 'Upcoming & Active',
      pastTab: 'Past & Cancelled',
      alreadyBookedBadge: 'Already Booked',
      viewBookingBtn: 'View Booking',
      alreadyBookedNoticeTitle: 'You already booked this ride',
      alreadyBookedNoticeBody: 'Check your seat status, driver phone number, and pickup chat inside My Rides.',
      driverPhoneLabel: 'Driver Phone',
      passengerPhoneLabel: 'Passenger Phone',
      callNowBtn: 'Call',
      reachedDestinationBtn: 'Reached Destination · Complete Ride',
      incomingForTripsHeading: 'Passengers Who Booked Your Trips',
      noIncomingForTrips: 'No passenger bookings on your trips yet. New requests appear here right away.',
    },
    footer: {
      tagline: 'खाली सिटलाई आम्दानीमा बदलौँ! · Share empty seats across Nepal.',
      architectureNote:
        'Intercity & Return Ride Sharing · Available in English and नेपाली.',
      ipNotice:
        'KHĀLI BUS Nepal · Community-first ride and cost sharing.',
      copyright: '© 2026 KHĀLI BUS Nepal.',
      privacyLink: 'Privacy Policy',
      termsLink: 'Terms & Conditions',
    },
    legal: {
      privacyTitle: 'Privacy Policy',
      termsTitle: 'Terms & Conditions',
      subtitle: 'How KHĀLI BUS Nepal protects passenger & driver identity, phone numbers, and trip records.',
      effectiveNote: 'Effective 2026 · KHĀLI BUS Nepal. Account deletion is available anytime in Settings.',
    },
    pwa: {
      installBtn: 'Install App',
      installShortBtn: 'Get App',
      drawerSubtitle: 'Add KHĀLI BUS to your home screen for one-tap access',
      iosGuideTitle: 'Install KHĀLI BUS on iPhone / iPad',
      iosStep1: '1. Tap the Share button in Safari at the bottom or top of your screen.',
      iosStep2: '2. Scroll down and tap "Add to Home Screen", then tap Add.',
      browserGuideTitle: 'Install KHĀLI BUS from Browser',
      browserStep1: '1. Open your browser menu (⋮ in Chrome/Edge on Android or Desktop, or the install icon in the address bar).',
      browserStep2: '2. Tap "Install app" or "Add to Home screen" to launch KHĀLI BUS like a native mobile app.',
      closeBtn: 'Got it',
      offlineBadge: 'Offline Mode — Cached app view active',
    },
  },
  ne: {
    nav: {
      returnTrips: 'फिर्ती यात्रा',
      vehicles: 'सवारी साधन',
      platforms: 'कसरी चल्छ',
      safety: 'सुरक्षा',
      joinPilot: 'यात्रा पोस्ट गर्नुहोस्',
      accountCta: 'लगइन',
      findRide: 'यात्रा खोज्नुहोस्',
      postSeats: 'यात्रा पोस्ट गर्नुहोस्',
      howItWorks: 'कसरी चल्छ',
      backToSearch: 'यात्रा खोज्न फर्कनुहोस्',
      menuOpen: 'मेनु खोल्नुहोस्',
      menuClose: 'मेनु बन्द गर्नुहोस्',
    },
    hero: {
      regionalContext: 'नेपाल सहर–सहर तथा फिर्ती सवारी साझेदारी',
      visionTitle: 'कम खर्चमा, सजिलो र सुरक्षित यात्रा',
      visionSubtitle:
        'कुनै सहर जाँदै हुनुहुन्छ? कार, जीप, भ्यान वा बाइकको खाली सिटमा सँगै यात्रा गर्नुहोस्।',
      marketplaceNote:
        'नेपालभरिका राजमार्गमा जाने र फर्कने सवारी साझेदारी।',
      primaryCta: 'यात्रा खोज्नुहोस्',
      secondaryCta: 'यात्रा पोस्ट गर्नुहोस्',
      imageAlt: 'नेपालको पहाडी राजमार्गमा गुडिरहेको आधुनिक सवारी साधन',
      searchCardTitle: 'कहाँ जाने हो?',
      searchCardSubtitle: 'सुरु स्थान, गन्तव्य र मिति छानेर खाली सिट हेर्नुहोस्।',
      originLabel: 'कहाँबाट',
      destinationLabel: 'कहाँ जाने',
      dateLabel: 'मिति',
      passengersLabel: 'यात्रु',
      vehicleLabel: 'सवारी',
      directionOneWay: 'एकतर्फी मात्र',
      directionReturn: 'फिर्ती र सबै यात्रा',
      anyVehicle: 'कुनै पनि सानो सवारी',
      swapLocations: 'स्थान साटासाट गर्नुहोस्',
      previewSearchBtn: 'खोज्नुहोस्',
      previewNoticeTitle: 'खुला यात्राहरू',
      previewNoticeBody:
        'नेपालका राजमार्गमा चालकहरूले राखेका खाली सिटहरू यहाँ देखाइन्छ।',
      closePreview: 'सबै यात्रा देखाउनुहोस्',
      searchBtn: 'खोज्नुहोस्',
      searchingText: 'यात्रा खोजिँदैछ...',
      resultsHeading: 'उपलब्ध यात्राहरू',
      noMatchesText:
        'यस बाटोमा हाल खाली सिट भेटिएन। अरू यात्रा हेर्न रिसेट गर्नुहोस् वा तपाईं चालक हुनुहुन्छ भने सिट राख्नुहोस्।',
      searchErrorText: 'यात्रा लोड गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।',
      matchExactReturn: 'फिर्ती यात्रा',
      matchCorridorReturn: 'बाटामा पर्ने फिर्ती यात्रा',
      matchExactOutbound: 'सिधा यात्रा',
      matchCorridorOutbound: 'तपाईंको स्टप हुँदै जाने',
      matchReverseOpportunity: 'विपरीत दिशाको फिर्ती यात्रा',
      seatsLeftLabel: 'सिट खाली',
      farePerSeatLabel: 'प्रति सिट',
      phase5BookingNote: 'लगइन गरेपछि सिट अनुरोध र चालकसँग कुराकानी गर्न सकिन्छ।',
      vehicleStatusPending: 'कागजात जाँचमा',
      vehicleStatusVerified: 'प्रमाणित चालक र सवारी',
      driverLabel: 'चालक',
      waypointsLabel: 'रोकिने ठाउँ',
      clearSearchBtn: 'सबै हेर्नुहोस्',
      requestSeatBtn: 'सिट बुक गर्नुहोस्',
      closeRequestBtn: 'रद्द गर्नुहोस्',
      pickupPointLabel: 'कहाँ चढ्ने?',
      dropoffPointLabel: 'कहाँ ओर्लने?',
      seatsToRequestLabel: 'सिट संख्या',
      notesToDriverLabel: 'चालकलाई सन्देश (ऐच्छिक)',
      submitBookingBtn: 'सिट अनुरोध पठाउनुहोस्',
      bookingRequestedMsg:
        'अनुरोध पठाइयो! चालकको स्वीकृति र म्यासेज हेर्न माथिको मेनुबाट खाता खोल्नुहोस्।',
      signInToBookNotice: 'बुक गर्न लगइन गर्नुहोस्',
      ownTripNotice: 'तपाईंको आफ्नै यात्रा',
      totalEstimatedLabel: 'जम्मा खर्च साझेदारी',
      viewMapBtn: 'रुट नक्सा',
      hideMapBtn: 'नक्सा लुकाउनुहोस्',
      browseOpenTitle: 'नेपालभरिका ताजा खुला यात्राहरू',
      browseOpenSubtitle: 'तलको यात्रा छान्नुहोस् वा माथि आफ्नो बाटो खोज्नुहोस्।',
      browseEmptyText: 'अहिले कुनै खुला यात्रा राखिएको छैन। गाडी लिएर जाँदै हुनुहुन्छ भने पहिलो यात्रा पोस्ट गर्नुहोस्!',
      postFirstTripBtn: 'यात्रा पोस्ट गर्नुहोस्',
      leavingFromPlaceholder: 'कहाँबाट? (जस्तै: बुटवल)',
      goingToPlaceholder: 'कहाँ जाने? (जस्तै: काठमाडौँ)',
      passengerUnitSingular: 'यात्रु',
      passengerUnitPlural: 'यात्रु',
      trust1Title: 'कम खर्चमा यात्रा छनौट',
      trust1Body:
        'नेपालको जुनसुकै सहर जाँदा पनि एउटै बाटो जाने चालकसँग इन्धन खर्च बाँडेर यात्रा गर्नुहोस्।',
      trust2Title: 'विश्वसनीय चालक र सवारी',
      trust2Body:
        'चालकको लाइसेन्स र ब्लुबुक जाँच गरिन्छ, र प्रत्येक सवारीको सिट सीमाअनुसार मात्र बुकिङ हुन्छ।',
      trust3Title: 'छिटो छान्नुहोस्, सिधै यात्रा गर्नुहोस्',
      trust3Body:
        'केही सेकेन्डमै सिट अनुरोध पठाउनुहोस्, एपभित्रै म्यासेज गर्नुहोस् र सिधै नगदमा मिलाउनुहोस्।',
      driverBannerTitle: 'आफ्नो गाडी लिएर कतै जाँदै हुनुहुन्छ?',
      driverBannerBody:
        'आफू जाँदा वा रित्तो फर्किंदा खाली सिट राखेर बाटोको इन्धन खर्च बचाउनुहोस्।',
      driverBannerBtn: 'यात्रा पोस्ट गर्नुहोस्',
      popularRoutesTitle: 'तपाईं कहाँ जान चाहनुहुन्छ?',
      popularRoutesSubtitle: 'लोकप्रिय बाटोमा एक क्लिक गरेर तुरुन्तै उपलब्ध गाडी हेर्नुहोस्।',
    },
    corridorMap: {
      heading: 'नेपाल राजमार्ग रुट नक्सा पूर्वावलोकन',
      distanceLabel: 'अनुमानित राजमार्ग',
      durationLabel: 'अनुमानित समय',
      customCorridorLabel: 'स्थानीय नेपाल रुट',
      referenceNote: 'राजमार्ग रुट सन्दर्भ नक्सा (Secrets मा Google Maps API Key राखेपछि लाइभ नक्सा सक्रिय हुनेछ)',
    },
    returnTrip: {
      sectionTitle: '०१. रिटर्न ट्रिप म्याचिङ (फिर्ती यात्रा मिलान)',
      sectionLead:
        'धेरै चालकहरू निजी वा काम विशेषले यात्रा गर्दा फर्कने क्रममा खाली सिट लिएर फर्कन्छन्। KHĀLI BUS ले योजना गरिएको फिर्ती यात्रा पोस्ट गरी सोही दिशाका यात्रुसँग मिलान गर्छ।',
      tabOutbound: 'जाने र फर्कने पूर्ण चक्र',
      tabReturn: 'फिर्ती रुट मिलान प्रक्रिया',
      corridorCaption: 'उदाहरण मार्ग: बुटवल ↔ काठमाडौँ (पृथ्वी र पूर्व-पश्चिम राजमार्ग)',
      corridorDetail:
        'एक चालक निजी कामका लागि बुटवलबाट काठमाडौँ आउँछन् र फर्कने समयमा ३ खाली सिटसहित बुटवल फिर्ती यात्रा पोस्ट गर्छन्।',
      imageAlt: 'नेपालको नदी किनारको पृथ्वी राजमार्गमा गुडिरहेको आधुनिक कार',
    },
    vehicles: {
      sectionTitle: '०२. योग्य साना सवारी श्रेणीहरू',
      sectionLead:
        'नेपालमा प्रचलित साना सवारी साधनका लागि विशेष रूपमा तयार। सवारी श्रेणी, ब्रान्ड, मोडेल र इन्धन विकल्पहरू डेटाबेस-आधारित छन् र एडमिन ड्यासबोर्डबाट व्यवस्थापन हुन्छन्।',
      exclusionNotice:
        'नीतिगत बहिष्कार: प्रारम्भिक प्लेटफर्ममा ठूला बस, भारी ट्रक र भारी व्यावसायिक सवारी साधन समावेश गरिने छैनन्।',
      fuelFilterLabel: 'इन्धन / ऊर्जा प्रकार छान्नुहोस्:',
      allFuels: 'सबै इन्धन प्रकार',
      supportedFuelsLabel: 'समर्थित इन्धन / ऊर्जा',
      sampleBrandsLabel: 'नेपालमा उपलब्ध प्रमुख ब्रान्ड र मोडेल',
      capacityLabel: 'सामान्य यात्रु सिट',
      legalGateLabel: 'कानूनी स्वीकृति',
      imageAlt: 'काठमाडौँ उपत्यकाको पहाडी दृश्य नजिकै राखिएका विद्युतीय कार र स्कुटर',
    },
    ecosystem: {
      sectionTitle: '०३. मोबाइल र वेब प्लेटफर्म संरचना',
      sectionLead:
        'एकीकृत REST API र साझा डोमेन मोडेलमा आधारित संरचना ताकि एन्ड्रोइड, आईओएस र वेब एडमिन ड्यासबोर्ड नेपालभरि सहज रूपमा विस्तार हुन सकून्।',
      architectureNoteTitle: 'मोबाइल-तयार आधार (Android र iOS)',
      architectureNoteBody:
        'चरण १ मा तयार गरिएका TypeScript डोमेन स्किमा, नेपाली/अंग्रेजी भाषा प्रणाली र सवारी नियमहरू भविष्यका मोबाइल एप र PostgreSQL + PostGIS ब्याकएन्डसँग सिधै मिल्नेछन्।',
      capabilitiesHeading: 'मुख्य RFP विशेषताहरू',
    },
    safety: {
      sectionTitle: '०४. प्रमाणीकरण, भुक्तानी र कानूनी तयारी',
      sectionLead:
        'यात्रु बुकिङ सुरु गर्नुअघि प्रत्येक चालक, सवारी श्रेणी र भुक्तानी प्रक्रिया कडा सुरक्षा तथा कानूनी जाँचबाट पार हुनुपर्दछ।',
      verificationTitle: 'सुरक्षा र प्रमाणीकरण नियन्त्रण',
      paymentsTitle: 'नेपालका स्वीकृत भुक्तानी प्रदायकहरू',
      paymentsPolicy:
        'KHĀLI BUS ले मर्चेन्ट स्वीकृतिपछि नेपालका स्वीकृत भुक्तानी प्रदायकहरूसँग मात्र एकीकरण गर्नेछ र कुनै अनधिकृत वालेट वा एस्क्रो सेवा सञ्चालन गर्ने छैन।',
      legalComplianceTitle: 'श्रेणीगत कानूनी समीक्षा',
      legalComplianceBody:
        'निजी कार, मोटरसाइकल, स्कुटर, साना पिकअप र व्यावसायिक भ्यानहरूका लागि नेपालका संघीय र प्रादेशिक नियम फरक छन्। आवश्यक कानूनी स्वीकृतिपछि मात्र एडमिनले प्रत्येक श्रेणी सक्रिय गर्नेछन्।',
    },
    roadmap: {
      sectionTitle: '०५. सात-चरणीय विकास योजना र पाइलट दर्ता',
      sectionLead:
        'UI/UX आधारबाट डेटाबेस प्रमाणीकरण, रुट म्याचिङ इन्जिन, एडमिन ड्यासबोर्ड र स्वीकृत भुक्तानी एकीकरणसम्मको पारदर्शी चरणहरू।',
      phasePrefix: 'चरण',
      statusCompleted: 'पूरा भएको',
      statusActive: 'हालको चरण',
      statusUpcoming: 'आगामी',
      interestTitle: 'प्रारम्भिक पाइलटमा सहभागी हुनुहोस्',
      interestLead:
        'आफ्नो प्रमाणित KHĀLI BUS खातामार्फत नेपालको यात्रा मार्ग दर्ता गर्नुहोस्।',
      nameLabel: 'पूरा नाम',
      namePlaceholder: 'उदाहरण: सुमन अधिकारी',
      phoneLabel: 'नेपाल मोबाइल नम्बर',
      phonePlaceholder: '+977 98XXXXXXXX',
      corridorLabel: 'मुख्य सहर / यात्रा मार्ग',
      corridorPlaceholder: 'उदाहरण: बुटवल – काठमाडौँ',
      roleLabel: 'सहभागिता भूमिका',
      rolePassenger: 'यात्रु',
      roleDriver: 'चालक / सवारी धनी',
      rolePartner: 'क्षेत्रीय साझेदार',
      submitBtn: 'पाइलट रुचि सुरक्षित गर्नुहोस्',
      signInRequired: 'डेटाबेसमा सुरक्षित राख्न कृपया Google बाट लगइन गर्नुहोस्।',
      signInSaveBtn: 'Google बाट लगइन गर्नुहोस्',
      validationError: 'कृपया पूरा नाम, १० अंकको वैध मोबाइल नम्बर र यात्रा मार्ग लेख्नुहोस्।',
      submittedTitle: 'पाइलट रुचि सुरक्षित गरियो',
      submittedBody:
        'तपाईंको पाइलट दर्ता डेटाबेसमा सुरक्षित रूपमा भण्डारण भएको छ र अडिट लगमा दर्ता गरिएको छ।',
      savedListHeading: 'तपाईंले दर्ता गरेका यात्रा मार्गहरू',
      resetForm: 'अर्को मार्ग थप्नुहोस्',
    },
    account: {
      sectionTitle: 'तपाईंको यात्रा, बुकिङ र खाता',
      sectionLead:
        'सिट बुक गर्न, चालकसँग कुरा गर्न, वा आफ्नो सवारीका खाली सिट राख्न एकपटक लगइन गर्नुहोस्।',
      signInTitle: 'सिट बुक गर्न वा यात्रा राख्न लगइन गर्नुहोस्',
      signInBody:
        'Google खाताबाट सजिलै सुरु गर्नुहोस्। एकपटक आफ्नो मोबाइल नम्बर र सहर राखेपछि यात्रा बुक गर्न वा खाली सिट सेयर गर्न सकिन्छ।',
      signInBtn: 'Google बाट लगइन गर्नुहोस्',
      signInGoogleBtn: 'Gmail / Google बाट लगइन गर्नुहोस्',
      signInFacebookBtn: 'Facebook बाट लगइन गर्नुहोस्',
      signOutBtn: 'लगआउट',
      signedInLabel: 'लगइन खाता',
      loadingText: 'तपाईंको विवरण लोड हुँदैछ...',
      tabCore: 'मेरो विवरण',
      tabPassenger: 'यात्रा रुचि',
      tabDriver: 'चालक लाइसेन्स',
      fullNameLabel: 'पूरा नाम',
      dateOfBirthLabel: 'जन्म मिति',
      mobileLabel: 'नेपाल मोबाइल नम्बर',
      mobileStatusLabel: 'फोन',
      mobilePendingLabel: 'OTP प्रमाणित गर्न बाँकी',
      mobileVerifiedLabel: 'OTP प्रमाणित',
      mobileChangeOtpHint: 'मोबाइल नम्बर परिवर्तन गर्नुभएकोले सेभ गर्नुअघि नयाँ नम्बर OTP बाट प्रमाणित गर्नुहोस्।',
      languageLabel: 'भाषा',
      accountTypeLabel: 'म यो एप कसरी चलाउँछु?',
      typePassenger: 'यात्रु',
      typeDriver: 'चालक',
      typeBoth: 'दुवै',
      homeCityLabel: 'सहर / ठाउँ',
      provinceLabel: 'प्रदेश',
      districtLabel: 'जिल्ला',
      municipalityLabel: 'नगरपालिका / गाउँपालिका',
      wardNumberLabel: 'वडा नं.',
      toleLabel: 'टोल / गाउँ',
      emergencyNameLabel: 'आपत्कालीन सम्पर्क नाम',
      emergencyPhoneLabel: 'आपत्कालीन सम्पर्क फोन',
      saveCoreBtn: 'मेरो विवरण सुरक्षित गर्नुहोस्',
      coreSavedMsg: 'तपाईंको विवरण र आपत्कालीन सम्पर्क सुरक्षित भयो।',
      corridorLabel: 'प्रायः जाने बाटो',
      seatNeedLabel: 'सामान्यतया चाहिने सिट',
      travelNotesLabel: 'यात्रा टिप्पणी (ऐच्छिक)',
      savePassengerBtn: 'रुचि सुरक्षित गर्नुहोस्',
      passengerSavedMsg: 'यात्रा रुचि सुरक्षित भयो।',
      licenceNumberLabel: 'सवारी चालक अनुमतिपत्र नम्बर',
      licenceIssuedDateLabel: 'लाइसेन्स लिएको मिति',
      licenceExpiryLabel: 'लाइसेन्स सकिने मिति',
      operatingCorridorsLabel: 'चलाउने मुख्य बाटो',
      verificationStatusLabel: 'प्रमाणीकरण अवस्था',
      statusPendingReview: 'जाँच हुँदैछ',
      statusVerified: 'प्रमाणित',
      statusRejected: 'सच्याउन आवश्यक',
      statusSuspended: 'रोकिएको',
      verificationNotice:
        'यात्रुको सुरक्षाका लागि तपाईंको लाइसेन्स र सवारी विवरण KHĀLI BUS टोलीद्वारा जाँच गरिन्छ।',
      saveDriverBtn: 'लाइसेन्स विवरण सुरक्षित गर्नुहोस्',
      driverSavedMsg: 'लाइसेन्स विवरण सुरक्षित भयो।',
      tabVehicles: 'मेरा सवारी',
      tabTrips: 'यात्रा पोस्ट गर्नुहोस्',
      tabBookings: 'बुकिङहरू',
      tabNotifications: 'सूचना',
      tabSafety: 'सुरक्षा र SOS',
      tabProfileHelp: 'प्रोफाइल र मद्दत',
      tabAdmin: 'एडमिन',
      tabAdminCatalog: 'सवारी सूची',
      tabAdminDashboard: 'एडमिन र जाँच',
      setupPhoneHint:
        'सजिलो चरण: यात्रु र चालकले सम्पर्क गर्न सकून् भन्नका लागि तल आफ्नो नाम, मोबाइल नम्बर र पूरा ठेगाना राख्नुहोस्।',
      deleteAccountTitle: 'खाता र व्यक्तिगत डेटा मेटाउनुहोस्',
      deleteAccountBody:
        'तपाईंको KHĀLI BUS प्रोफाइल, यात्रा रुचि र चालक लाइसेन्स विवरण स्थायी रूपमा मेटिनेछ। पछि फिर्ता ल्याउन सकिने छैन।',
      deleteAccountBtn: 'मेरो खाता मेटाउनुहोस्',
      deleteModalTitle: 'खाता स्थायी रूपमा मेटाउने पुष्टि गर्नुहोस्',
      deleteModalBody:
        'तपाईंको खाता, प्रोफाइल फोटो र सबै प्रोफाइल विवरण स्थायी रूपमा मेटिनेछ। पक्का गर्न तल DELETE लेख्नुहोस्।',
      deleteModalInputLabel: 'पुष्टि गर्न DELETE लेख्नुहोस्',
      deleteModalConfirmBtn: 'खाता स्थायी रूपमा मेटाउनुहोस्',
      deleteModalCancelBtn: 'खाता राख्नुहोस्',
      deletingAccountBtn: 'खाता मेटिँदैछ...',
      deleteKeywordError: 'कृपया पुष्टि गर्न ठूला अक्षरमा DELETE लेख्नुहोस्।',
    },
    bookings: {
      passengerHeading: 'तपाईंका यात्रु बुकिङ अनुरोधहरू',
      passengerSubheading:
        'तुरुन्त स्वीकृति अवस्था हेर्नुहोस्, चालकसँग चढ्ने स्थान समन्वय गर्नुहोस् वा आवश्यक परे रद्द गर्नुहोस्।',
      driverHeading: 'तपाईंको यात्राका लागि आएका सिट अनुरोधहरू',
      driverSubheading:
        'अनुरोध स्वीकृत गर्दा यात्राको खाली सिट स्वतः घट्छ र रद्द भएमा सिट पुनः खुल्छ।',
      emptyPassengerBookings: 'तपाईंले हालसम्म कुनै सिट अनुरोध गर्नुभएको छैन। माथि यात्रा खोजेर अनुरोध गर्नुहोस्।',
      emptyDriverBookings: 'तपाईंको यात्रामा हालसम्म कुनै यात्रुको अनुरोध आएको छैन।',
      pickupLabel: 'चढ्ने स्थान',
      dropoffLabel: 'ओर्लने स्थान',
      seatsLabel: 'सिट',
      totalContributionLabel: 'कुल योगदान',
      paymentPendingLabel: 'अनलाइन भुक्तानी बाँकी (ऐच्छिक — परीक्षण बुकिङ खुला)',
      confirmBtn: 'सिट स्वीकृत गर्नुहोस्',
      rejectBtn: 'अस्वीकार गर्नुहोस्',
      cancelBookingBtn: 'बुकिङ रद्द गर्नुहोस्',
      completeBookingBtn: 'पूरा भयो चिन्ह लगाउनुहोस्',
      openChatBtn: 'पिकअप संवाद',
      closeChatBtn: 'संवाद बन्द गर्नुहोस्',
      chatHeading: 'पिकअप समन्वय मेसेजिङ',
      chatPlaceholder: 'चढ्ने ठाउँ वा समयबारे सन्देश लेख्नुहोस् (अधिकतम ३०० अक्षर)...',
      sendMessageBtn: 'पठाउनुहोस्',
      emptyMessages: 'हालसम्म कुनै सन्देश छैन। यहाँ चढ्ने स्थान तय गर्नुहोस्।',
      statusRequested: 'चालक स्वीकृतिको प्रतीक्षामा',
      statusConfirmed: 'स्वीकृत',
      statusRejected: 'चालकद्वारा अस्वीकृत',
      statusCancelledPax: 'यात्रुद्वारा रद्द गरिएको',
      statusCancelledDrv: 'चालकद्वारा रद्द गरिएको',
      statusCompleted: 'सम्पन्न',
      passengerNameLabel: 'यात्रु',
      driverNameLabel: 'चालक',
      reportSafetyBtn: 'सुरक्षा / SOS रिपोर्ट',
      chooseSettlementLabel: 'भुक्तानी र परीक्षण बुकिङ विकल्प:',
      directCashBtn: 'अनलाइन भुक्तानी बिना अगाडि बढ्नुहोस् (प्रत्यक्ष / परीक्षण)',
      payEsewaBtn: 'eSewa बाट तिर्नुहोस्',
      payKhaltiBtn: 'Khalti बाट तिर्नुहोस्',
      payConnectIpsBtn: 'ConnectIPS बाट तिर्नुहोस्',
      confirmCashReceivedBtn: 'नगद प्राप्त भयो चिन्ह लगाउनुहोस्',
      paymentStatusDirectCash: 'प्रत्यक्ष नगद / अनलाइन भुक्तानी बिना सहमति',
      paymentStatusGatewayInitiated: 'भुक्तानी गेटवे प्रक्रिया सुरु गरिएको',
      paymentStatusSettled: 'भुक्तानी सम्पन्न र प्रमाणित',
      paymentCompletedWithoutGateway: 'अनलाइन भुक्तानी बिना सम्पन्न (परीक्षण / प्रत्यक्ष)',
      onlineGatewaysDisabledNotice:
        'स्यान्डबक्स वा मर्चेन्ट क्रेडेन्सियल नराखिएसम्म अनलाइन गेटवे (eSewa, Khalti, ConnectIPS) निष्क्रिय छन्। अनलाइन भुक्तानी बिना नै परीक्षण बुकिङ पूरा गर्न सकिन्छ।',
      gatewayDisabledBadge: 'निष्क्रिय',
      merchantPendingNote: 'विकासको क्रममा मर्चेन्ट क्रेडेन्सियल ऐच्छिक छन्।',
      noWalletPolicyNote: 'प्लेटफर्ममा कुनै अनधिकृत वालेट वा एस्क्रो छैन — स्वीकृत नेपाली प्रदायक वा प्रत्यक्ष भुक्तानी मात्र।',
    },
    notifications: {
      heading: 'लाइभ बुकिङ र यात्रा सूचनाहरू',
      subheading:
        'यात्रुले सिट अनुरोध गर्दा वा चालकले स्वीकृति/अस्वीकृति दिँदा तुरुन्त सूचना प्राप्त हुन्छ।',
      markAllReadBtn: 'सबै पढिएको चिन्ह लगाउनुहोस्',
      markReadBtn: 'पढिएको चिन्ह लगाउनुहोस्',
      readLabel: 'पढिएको',
      unreadLabel: 'नपढिएको',
      emptyNotifications: 'हालसम्म कुनै सूचना छैन। यात्रा र बुकिङ गतिविधि यहाँ लाइभ देखिनेछ।',
      enableAlertsBtn: 'ब्राउजर अलर्ट सक्रिय गर्नुहोस्',
      alertsEnabledLabel: 'ब्राउजर अलर्ट सक्रिय छ',
      alertsBlockedLabel: 'ब्राउजर सेटिङमा अलर्ट ब्लक गरिएको छ',
    },
    driverTrips: {
      heading: 'चालक यात्रा वा फिर्ती यात्रा पोस्ट गर्नुहोस्',
      subheading:
        'जाने यात्रा वा घर फर्कने योजना गरिएको फिर्ती यात्राका खाली सिटहरू पोस्ट गर्नुहोस्। उपलब्ध सिट दर्ता गरिएको सवारीको कानूनी सीमाभित्र रहन्छ।',
      noVehiclesNotice:
        'यात्रा पोस्ट गर्नुअघि कृपया "मेरा सवारी साधन" ट्याबमा कम्तीमा एक सवारी दर्ता गर्नुहोस्।',
      selectVehicleLabel: 'दर्ता गरिएको सवारी',
      tripTypeLabel: 'यात्रा प्रकार',
      typeOutbound: 'जाने यात्रा (Outbound)',
      typeReturn: 'योजना गरिएको फिर्ती यात्रा (Return Trip)',
      originLabel: 'सुरु हुने स्थान / सहर',
      destinationLabel: 'गन्तव्य स्थान / सहर',
      waypointsLabel: 'बाटोका प्रमुख स्टपहरू (कमा राखेर लेख्नुहोस्)',
      waypointsPlaceholder: 'उदाहरण: मुग्लिङ, कुरिनटार, मलेखु',
      departureDateLabel: 'प्रस्थान मिति',
      departureTimeLabel: 'प्रस्थान समय',
      seatsLabel: 'उपलब्ध खाली सिट',
      contributionLabel: 'लागत-साझेदारी योगदान (रु / सिट)',
      notesLabel: 'पिकअप र सामान टिप्पणी (ऐच्छिक)',
      notesPlaceholder: 'उदाहरण: कलङ्की चोक नजिक पिकअप, सानो झोला राख्न मिल्ने',
      includeReturnLabel: 'योजना गरिएको फिर्ती यात्रा पनि सँगै पोस्ट गर्नुहोस् (सुरु/गन्तव्य स्वतः उल्टिन्छ)',
      returnDateLabel: 'फर्कने मिति',
      returnTimeLabel: 'फर्कने समय',
      submitTripBtn: 'यात्रा प्रकाशित गर्नुहोस्',
      postedMsg: 'यात्रा लाइभ खोजी सूचीमा प्रकाशित गरियो।',
      postedWithReturnMsg: 'जाने यात्रा र सम्बन्धित फिर्ती यात्रा एकैसाथ प्रकाशित गरियो।',
      listHeading: 'तपाईंले पोस्ट गरेका यात्रा र फिर्ती यात्राहरू',
      emptyTrips: 'तपाईंले हालसम्म कुनै यात्रा पोस्ट गर्नुभएको छैन।',
      statusOpen: 'खुला',
      statusFull: 'भरिएको',
      statusInProgress: 'यात्रामा',
      statusCompleted: 'पूरा भएको',
      statusCancelled: 'रद्द गरिएको',
      markCompletedBtn: 'पूरा भयो चिन्ह लगाउनुहोस्',
      cancelTripBtn: 'यात्रा रद्द गर्नुहोस्',
      linkedReturnLabel: 'जोडिएको फिर्ती चक्र',
      seatsTotalUnit: 'सिट',
      vehicleTypeLabel: 'कुन गाडी हो?',
      vehicleNameLabel: 'गाडीको नाम / मोडेल',
      vehicleNamePlaceholder: 'उदाहरण: सेतो सुजुकी स्विफ्ट / स्कोर्पियो',
      vehiclePlateLabel: 'गाडीको नम्बर प्लेट',
      vehiclePlatePlaceholder: 'उदाहरण: बा १२ च ४५६७',
      vehiclePhotoLabel: 'नम्बर प्लेट देखिने गाडीको फोटो (अनिवार्य)',
      vehiclePhotoHint: 'गाडी र गाडीको नम्बर प्लेट स्पष्ट देखिने फोटो अपलोड गर्नुहोस्।',
      missingVehiclePhotoError: 'कृपया गाडीको नम्बर प्लेट स्पष्ट देखिने फोटो अपलोड गर्नुहोस्।',
      missingVehicleFieldsError: 'कृपया गाडीको नाम/मोडेल र नम्बर प्लेट लेख्नुहोस्।',
      useSavedVehicleLabel: 'पहिले सेभ गरेको गाडी वा नयाँ गाडी',
      addNewVehicleToggle: '+ यो यात्राको लागि अर्को गाडी राख्नुहोस्',
      numberPlateBadgeLabel: 'नम्बर प्लेट',
    },
    vehicleMgmt: {
      heading: 'आफ्नो सवारी साधन थप्नुहोस्',
      subheading:
        'सवारीको प्रकार, ब्रान्ड, मोडेल र इन्धन छान्नुहोस्। यात्रु सिट संख्या सवारीको सिट सीमाभन्दा बढी राख्न मिल्दैन।',
      needSeedNotice:
        'सवारी विकल्पहरू एडमिनबाट सेटअप हुँदैछन्। कृपया केहीबेरमा फेरि हेर्नुहोस्।',
      categoryLabel: 'सवारीको प्रकार',
      brandLabel: 'ब्रान्ड',
      modelLabel: 'मोडेल',
      yearLabel: 'बनेको वर्ष',
      fuelLabel: 'इन्धन / ऊर्जा',
      regNumberLabel: 'नम्बर प्लेट',
      colorLabel: 'रङ',
      totalSeatsLabel: 'कुल सिट (चालक सहित)',
      availSeatsLabel: 'यात्रुका लागि खाली सिट',
      photoNotesLabel: 'सवारी फोटो वा विवरण',
      regDocLabel: 'ब्लुबुक नम्बर / विवरण',
      insuranceDocLabel: 'बीमा / कागजात विवरण',
      submitVehicleBtn: 'सवारी सुरक्षित गर्नुहोस्',
      savedMsg: 'सवारी सुरक्षित भयो! अब एडमिनको सामान्य जाँचपछि सक्रिय हुनेछ।',
      registeredListHeading: 'तपाईंका सुरक्षित सवारी साधनहरू',
      emptyVehicles: 'तपाईंले अहिलेसम्म कुनै सवारी साधन थप्नुभएको छैन।',
      legalNotApprovedWarn:
        'नोट: यो सवारी प्रकारको क्षेत्रीय अनुमति आउन बाँकी छ, तर तपाईं विवरण अहिले नै सुरक्षित गर्न सक्नुहुन्छ।',
    },
    adminCatalog: {
      heading: 'डायनामिक सवारी सूची व्यवस्थापन (एडमिन)',
      subheading:
        'एप अपडेट नगरी सवारी श्रेणी, ब्रान्ड, मोडेल, इन्धन प्रकार र प्रादेशिक कानूनी स्वीकृति थप्नुहोस् वा सक्रिय/निष्क्रिय गर्नुहोस्।',
      seedBtn: 'RFP सवारी सूची Firestore मा सुरुवात गर्नुहोस्',
      seededStatus: 'Firestore सवारी सूची सक्रिय छ',
      notSeededStatus: 'डेटाबेस सवारी सूची अझै सुरुवात भएको छैन',
      seedSuccess: 'RFP अनुसारका श्रेणी, इन्धन, ब्रान्ड र मोडेल Firestore मा सुरक्षित गरियो।',
      subtabCategories: 'श्रेणी र क्षेत्र',
      subtabBrands: 'ब्रान्डहरू',
      subtabModels: 'मोडेलहरू',
      subtabFuels: 'इन्धन / ऊर्जा प्रकार',
      addCategoryHeading: 'नयाँ साना सवारी श्रेणी थप्नुहोस्',
      addBrandHeading: 'नयाँ सवारी ब्रान्ड थप्नुहोस्',
      addModelHeading: 'नयाँ सवारी मोडेल थप्नुहोस्',
      addFuelHeading: 'नयाँ इन्धन / ऊर्जा प्रकार थप्नुहोस्',
      activeLabel: 'सक्रिय',
      inactiveLabel: 'निष्क्रिय',
      legalApprovedLabel: 'कानूनी स्वीकृत',
      legalPendingLabel: 'कानूनी स्वीकृति बाँकी',
      toggleActiveBtn: 'सक्रिय/निष्क्रिय बदल्नुहोस्',
      toggleLegalBtn: 'कानूनी स्वीकृति बदल्नुहोस्',
      saveItemBtn: 'डेटाबेसमा थप्नुहोस्',
    },
    safetyReports: {
      heading: 'सुरक्षा घटना रिपोर्टिङ र SOS आपत्कालीन सहयोग',
      subheading:
        'यात्राका क्रममा आकस्मिक SOS समस्या, सवारी सुरक्षा जोखिम, रुट परिवर्तन वा व्यवहारसम्बन्धी गुनासो सिधै KHĀLI BUS एडमिनसमक्ष पठाउनुहोस्।',
      prefillBanner: 'तपाईंले छान्नुभएको बुकिङ / यात्रा सन्दर्भ स्वतः जोडिएको छ।',
      clearPrefillBtn: 'सन्दर्भ हटाउनुहोस्',
      reporterRoleLabel: 'रिपोर्ट गर्ने भूमिका',
      rolePassenger: 'यात्रु',
      roleDriver: 'चालक',
      categoryLabel: 'रिपोर्ट श्रेणी',
      catSosEmergency: 'SOS आपत्कालीन यात्रा संकट',
      catDriverConduct: 'चालक व्यवहार',
      catPassengerConduct: 'यात्रु व्यवहार',
      catVehicleSafety: 'सवारी सुरक्षा समस्या',
      catRouteDeviation: 'निर्धारित रुट परिवर्तन',
      catOther: 'अन्य सुरक्षा विषय',
      relatedContextLabel: 'सम्बन्धित यात्रा वा बुकिङ (ऐच्छिक)',
      relatedContextNone: 'सामान्य रिपोर्ट (विशेष बुकिङसँग नजोडिएको)',
      locationLabel: 'हालको राजमार्ग / नजिकको स्थान',
      locationPlaceholder: 'उदाहरण: पृथ्वी राजमार्ग, मुग्लिङ पुल नजिक',
      includeEmergencyLabel: 'यो रिपोर्टमा मेरो आपत्कालीन सम्पर्क विवरण पनि जोड्नुहोस्',
      noEmergencySavedHint: 'स्वतः जोड्न "मुख्य खाता र सुरक्षा" मा आपत्कालीन सम्पर्क सुरक्षित गर्नुहोस्।',
      descriptionLabel: 'घटना विवरण (१०–५०० अक्षर)',
      descriptionPlaceholder: 'के भयो, समय र आवश्यक तत्काल सहयोगबारे स्पष्ट लेख्नुहोस्...',
      submitBtn: 'सुरक्षा रिपोर्ट पठाउनुहोस्',
      submitSosBtn: 'तत्काल SOS अलर्ट पठाउनुहोस्',
      submittedMsg: 'सुरक्षा रिपोर्ट सुरक्षित गरियो र एडमिन समीक्षाको लागि दर्ता भयो।',
      listHeading: 'तपाईंले पठाउनुभएका सुरक्षा र SOS रिपोर्टहरू',
      emptyReports: 'तपाईंले हालसम्म कुनै सुरक्षा रिपोर्ट वा SOS पठाउनुभएको छैन।',
      severityHighSos: 'उच्च प्राथमिकता SOS',
      severityStandard: 'सामान्य समीक्षा',
      statusOpen: 'खुला',
      statusInvestigating: 'एडमिन जाँच भइरहेको',
      statusResolved: 'समाधान भएको',
      statusDismissed: 'खारेज गरिएको',
      adminNotesLabel: 'एडमिन समाधान टिप्पणी',
    },
    adminDashboard: {
      heading: 'एडमिन प्रशासन, प्रमाणीकरण र सुरक्षा ड्यासबोर्ड',
      subheading:
        'चालक लाइसेन्स र सवारी कागजात प्रमाणीकरण गर्नुहोस्, लाइभ SOS तथा सुरक्षा केस समाधान गर्नुहोस् र प्लेटफर्म प्रतिवेदन CSV डाउनलोड गर्नुहोस्।',
      refreshBtn: 'डेटा ताजा पार्नुहोस्',
      exportCsvBtn: 'CSV डाउनलोड',
      loadingText: 'Firestore बाट लाइभ प्लेटफर्म डेटा लोड हुँदैछ...',
      subtabVerifications: 'प्रमाणीकरण र प्रयोगकर्ता',
      subtabSafety: 'सुरक्षा र SOS केसहरू',
      subtabReports: 'प्लेटफर्म प्रतिवेदन र अडिट लग',
      filterAll: 'सबै',
      filterPending: 'जाँचको प्रतीक्षामा',
      filterVerified: 'प्रमाणित',
      filterFlagged: 'अस्वीकृत / निलम्बित',
      searchPlaceholder: 'नाम, इमेल, सहर, लाइसेन्स वा नम्बर प्लेट खोज्नुहोस्...',
      driversHeading: 'चालक लाइसेन्स प्रमाणीकरण सूची',
      vehiclesHeading: 'दर्ता भएका सवारी प्रमाणीकरण सूची',
      usersHeading: 'प्लेटफर्म प्रयोगकर्ता खाताहरू',
      emptyDrivers: 'छानिएको फिल्टरमा कुनै चालक प्रोफाइल भेटिएन।',
      emptyVehicles: 'छानिएको फिल्टरमा कुनै सवारी साधन भेटिएन।',
      emptyUsers: 'खोजिएको विवरणसँग मिल्ने खाता भेटिएन।',
      verifyBtn: 'प्रमाणित गर्नुहोस्',
      rejectBtn: 'अस्वीकार गर्नुहोस्',
      suspendBtn: 'निलम्बन गर्नुहोस्',
      activateUserBtn: 'सक्रिय गर्नुहोस्',
      suspendUserBtn: 'खाता निलम्बन',
      accountActiveLabel: 'सक्रिय',
      accountSuspendedLabel: 'निलम्बित',
      safetyOpenFilter: 'खुला र जाँचमा रहेका',
      safetyClosedFilter: 'समाधान र खारेज भएका',
      emptySafetyCases: 'छानिएको अवस्थामा कुनै सुरक्षा केस भेटिएन।',
      resolutionNotesLabel: 'एडमिन जाँच / समाधान टिप्पणी',
      resolutionNotesPlaceholder: 'जाँचको नतिजा वा गरिएको कारबाही लेख्नुहोस् (अधिकतम ३०० अक्षर)...',
      markInvestigatingBtn: 'जाँचमा राख्नुहोस्',
      markResolvedBtn: 'समाधान चिन्ह लगाउनुहोस्',
      markDismissedBtn: 'खारेज गर्नुहोस्',
      kpiUsers: 'दर्ता प्रयोगकर्ता',
      kpiDrivers: 'चालक (प्रमाणित / प्रतीक्षामा)',
      kpiVehicles: 'सवारी (प्रमाणित / प्रतीक्षामा)',
      kpiTrips: 'खुला यात्रा (फिर्ती मिलान)',
      kpiBookings: 'बुकिङ (स्वीकृत+)',
      kpiSafety: 'खुला सुरक्षा / SOS',
      auditHeading: 'प्रशासनिक अडिट लग',
      auditCollectionAll: 'सबै संग्रहहरू',
      emptyAuditLogs: 'छानिएको फिल्टरमा कुनै अडिट लग भेटिएन।',
      colTimestamp: 'समय',
      colAction: 'कार्य',
      colTarget: 'संग्रह / लक्ष्य',
      colSummary: 'सारांश',
      subtabReadiness: 'प्रक्षेपण तयारी र एकीकरण',
      readinessHeading: 'चरण ७ प्रणाली तयारी, भुक्तानी गेटवे र UAT जाँच',
      readinessSubheading:
        'ब्याकएन्ड API स्वास्थ्य, Firestore पठन गति, Google Maps स्थिति र स्वीकृत नेपाली भुक्तानी मर्चेन्ट क्रेडेन्सियलको वास्तविक जाँच।',
      runDiagnosticsBtn: 'लाइभ जाँच चलाउनुहोस्',
      apiHealthLabel: 'Express ब्याकएन्ड API (/api/health)',
      firestoreLatencyLabel: 'Firestore लाइभ प्रतिक्रिया समय',
      mapsConfigLabel: 'Google Maps API Key (VITE_GOOGLE_MAPS_API_KEY)',
      paymentsConfigHeading: 'नेपालका स्वीकृत भुक्तानी प्रदायक (सर्भर अवस्था)',
      configuredStatus: 'सक्रिय (Configured)',
      pendingCredentialsStatus: 'मर्चेन्ट क्रेडेन्सियल बाँकी',
      disabledOptionalStatus: 'निष्क्रिय (विकासमा ऐच्छिक)',
      uatChecklistHeading: 'उत्पादन र स्वचालित परीक्षण तयारी',
    },
    simpleGuide: {
      howTitle: 'KHĀLI BUS कसरी चलाउने? (३ सजिला चरण)',
      howSubtitle:
        'तपाईं अर्को सहर जान सिट खोज्दै हुनुहुन्छ वा खाली गाडी लिएर फर्किंदै हुनुहुन्छ भने १ मिनेटमै जोडिन सकिन्छ।',
      step1Title: '१. बाटो खोज्नुहोस् वा सिट राख्नुहोस्',
      step1Body:
        'यात्रुले जाने ठाउँ र मिति खोज्नुहोस्। चालकले जाने वा फर्कने यात्राका खाली सिट र भाडा राख्नुहोस्।',
      step2Title: '२. सिट पक्का गरी चढ्ने ठाउँ तय गर्नुहोस्',
      step2Body:
        'एक क्लिकमा सिट अनुरोध पठाउनुहोस्। चालकले स्वीकार गरेपछि एपभित्रै म्यासेज गरेर चढ्ने चोक तय गर्नुहोस्।',
      step3Title: '३. सँगै यात्रा र खर्च साझेदारी',
      step3Body:
        'सुरक्षित रूपमा सँगै यात्रा गर्नुहोस् र सिटको खर्च सिधै नगदमा (वा पछि अनलाइनबाट) मिलाउनुहोस्।',
      vehiclesTitle: 'कस्ता सवारी साधन चल्छन्?',
      vehiclesSubtitle:
        'यात्रा सहज र सुरक्षित राख्न नेपालमा चल्ने साना सवारी साधन मात्र समावेश गरिएका छन्।',
      vehiclesExcludedNote:
        'नोट: ठूला बस र भारी मालवाहक ट्रकहरू यस प्लेटफर्ममा समावेश छैनन्।',
      safetyTitle: 'सुरक्षित यात्राका सरल नियमहरू',
      safetySubtitle:
        'नेपालको सहर–सहर र स्थानीय यात्राका लागि व्यावहारिक सुरक्षा र पारदर्शी व्यवस्था।',
      safetyCard1Title: 'चालक र सवारीको जाँच',
      safetyCard1Body:
        'चालकको लाइसेन्स र सवारीको ब्लुबुक जाँच गरिन्छ, र सवारीको कानूनी क्षमताभन्दा बढी सिट राख्न मिल्दैन।',
      safetyCard2Title: 'आपत्कालीन सम्पर्क र SOS',
      safetyCard2Body:
        'प्रोफाइलमा परिवारको नम्बर सुरक्षित राख्नुहोस् र कुनै समस्या परे बुकिङबाटै तुरुन्त SOS पठाउनुहोस्।',
      safetyCard3Title: 'सरल भुक्तानी (कुनै वालेट झन्झट छैन)',
      safetyCard3Body:
        'परीक्षण वा सामान्य यात्रामा अनलाइन भुक्तानी बिना नै बुकिङ पूरा गरी चालकलाई सिधै नगद तिर्न सकिन्छ।',
      returnExampleTitle: 'काम सकेर रित्तो गाडी फर्किंदै हुनुहुन्छ?',
      returnExampleBody:
        'जस्तै, तपाईं कार लिएर बुटवलबाट काठमाडौँ आउनुभयो र फर्कंदा ३ सिट खाली छ भने फिर्ती यात्रा पोस्ट गर्नुहोस् — मुग्लिन, नारायणगढ वा बुटवल जाने यात्रुले तुरुन्तै बुक गर्नेछन्।',
    },
    onboarding: {
      title: 'आफ्नो प्रोफाइल पूरा गर्नुहोस्',
      subtitle:
        'एप चलाउनुअघि आफ्नो नाम, मोबाइल नम्बर, प्रोफाइल फोटो र तपाईं यात्रु हो कि चालक हो छान्नुहोस्।',
      driverUpgradeTitle: 'यात्रा पोस्ट गर्न चालक विवरण र फोटो अनिवार्य छ',
      driverUpgradeSubtitle:
        'यात्रुको विश्वासका लागि आफ्नो प्रोफाइल फोटो र सवारी चालक अनुमतिपत्र (लाइसेन्स) को फोटो अपलोड गर्नुहोस्।',
      roleQuestion: 'तपाईं KHĀLI BUS कसरी चलाउन चाहनुहुन्छ?',
      rolePassengerTitle: 'यात्रु',
      rolePassengerDesc: 'म अरूको गाडीमा सिट खोजेर यात्रा गर्न चाहन्छु।',
      roleDriverTitle: 'चालक',
      roleDriverDesc: 'म आफ्नो गाडी चलाउँछु र खाली सिटको यात्रा पोस्ट गर्छु।',
      roleBothTitle: 'दुवै (यात्रु र चालक)',
      roleBothDesc: 'म सिट खोज्न र आफ्नो गाडीको यात्रा पोस्ट गर्न दुवै चाहन्छु।',
      profilePhotoLabel: 'प्रोफाइल फोटो (अनिवार्य)',
      profilePhotoHint: 'आफ्नो अनुहार स्पष्ट देखिने फोटो छान्नुहोस् (JPG वा PNG)।',
      uploadPhotoBtn: 'फोटो छान्नुहोस्',
      changePhotoBtn: 'फोटो बदल्नुहोस्',
      photoReadyLabel: 'फोटो अपलोड भयो',
      licenceSectionTitle: 'ड्राइभिङ लाइसेन्स विवरण (चालकका लागि अनिवार्य)',
      licencePhotoLabel: 'लाइसेन्सको फोटो (अनिवार्य)',
      licencePhotoHint: 'आफ्नो सवारी चालक अनुमतिपत्र स्पष्ट देखिने फोटो अपलोड गर्नुहोस्।',
      submitProfileBtn: 'प्रोफाइल सेभ गरी अगाडि बढ्नुहोस्',
      savingText: 'सुरक्षित हुँदैछ...',
      missingProfilePhotoError: 'अगाडि बढ्न कृपया आफ्नो प्रोफाइल फोटो अपलोड गर्नुहोस्।',
      missingLicencePhotoError: 'चालक बन्न कृपया ड्राइभिङ लाइसेन्सको फोटो अपलोड गर्नुहोस्।',
      missingLicenceFieldsError: 'कृपया लाइसेन्स नम्बर, म्याद सकिने मिति र मुख्य रुट भर्नुहोस्।',
      publishPageTitle: 'आफ्नो यात्रा पोस्ट गर्नुहोस्',
      publishPageSubtitle:
        'कहाँबाट कहाँ जाने, कहिले हिँड्ने, कति सिट खाली छन् र प्रति सिट कति खर्च लाग्छ भर्नुहोस्।',
      publishSignInTitle: 'यात्रा पोस्ट गर्न Gmail बाट लगइन गर्नुहोस्',
      publishSignInBody:
        'आफ्नो प्रोफाइल प्रमाणित गर्न र खाली सिट यात्रुहरूसँग साझा गर्न Gmail बाट लगइन गर्नुहोस्।',
      publishVehicleTitle: 'पहिले आफ्नो गाडी थप्नुहोस्',
      publishVehicleSubtitle:
        'यात्रुले कुन कार, जीप, भ्यान वा बाइकमा यात्रा गर्ने हो देख्न सकून् भन्न एकपटक गाडी विवरण सेभ गर्नुहोस्।',
      addAnotherVehicleBtn: '+ अर्को गाडी थप्नुहोस्',
      backToTripFormBtn: '← यात्रा पोस्ट फाराममा फर्कनुहोस्',
      stepLogin: 'लगइन',
      stepDob: 'जन्म मिति',
      stepOtp: 'मोबाइल OTP',
      stepDetails: 'पूरा विवरण',
      stepLicence: 'लाइसेन्स',
      stepPhoto: 'प्रोफाइल फोटो',
      welcomeTitle: 'KHĀLI BUS नेपालमा स्वागत छ',
      welcomeSubtitle:
        'एप खोल्नुअघि कृपया Gmail वा Facebook बाट लगइन गर्नुहोस् र मोबाइल OTP तथा आफ्नो पूरा विवरण प्रमाणित गर्नुहोस्।',
      dobTitle: 'आफ्नो जन्म मिति राख्नुहोस्',
      dobSubtitle: 'जन्म मिति छानेर Enter थिच्नुहोस् वा अगाडि बढ्नुहोस् क्लिक गर्नुहोस्।',
      dobValidationError: 'कृपया वैध जन्म मिति राख्नुहोस् (कम्तीमा १६ वर्ष, र चालकका लागि १८+ वर्ष पूरा भएको हुनुपर्छ)।',
      nextBtn: 'अगाडि बढ्नुहोस्',
      backBtn: 'पछाडि',
      otpTitle: 'मोबाइल नम्बर OTP बाट प्रमाणित गर्नुहोस्',
      otpSubtitle: '१० अंकको नेपाल मोबाइल नम्बर राखी ६ अंकको OTP कोड प्रमाणित गर्नुहोस्।',
      sendOtpBtn: 'OTP पठाउनुहोस्',
      resendOtpBtn: 'फेरि OTP पठाउनुहोस्',
      verifyOtpBtn: 'OTP प्रमाणित गर्नुहोस्',
      otpInputLabel: '६ अंकको OTP कोड लेख्नुहोस्',
      otpPreviewNote: 'परीक्षण OTP कोड (SMS नगई स्क्रिनमा देखाइएको):',
      otpSmsSentNote: '६ अंकको OTP कोड तपाईंको मोबाइल नम्बरमा SMS बाट पठाइयो:',
      otpSetupTitle: 'वास्तविक SMS OTP पठाउन सेटअप आवश्यक छ',
      otpUseTestFallbackBtn: 'अहिलेका लागि परीक्षण OTP (Test Preview) प्रयोग गर्नुहोस्',
      otpVerifiedBadge: 'मोबाइल नम्बर OTP बाट प्रमाणित भयो',
      detailsTitle: 'आफ्नो भूमिका, विवरण र घरको पूरा ठेगाना भर्नुहोस्',
      detailsSubtitle: 'यात्रु र चालकको सुरक्षाका लागि तलका सबै विवरण अनिवार्य छन्।',
      addressSectionTitle: 'घरको पूरा ठेगाना',
      districtPlaceholder: 'उदाहरण: रूपन्देही',
      municipalityPlaceholder: 'उदाहरण: बुटवल उपमहानगरपालिका',
      wardPlaceholder: 'उदाहरण: ११',
      tolePlaceholder: 'उदाहरण: कालिकानगर टोल',
      missingAddressError: 'कृपया प्रदेश, जिल्ला, नगरपालिका/गाउँपालिका, वडा नम्बर र टोल अनिवार्य भर्नुहोस्।',
      missingEmergencyError: 'कृपया आपत्कालीन सम्पर्क नाम र वैध मोबाइल नम्बर भर्नुहोस्।',
      licenceTitle: 'चालक लाइसेन्स विवरण र फोटो',
      licenceDateOrderError: 'लाइसेन्स सकिने मिति लिएको मितिभन्दा पछिको हुनुपर्छ।',
      photoTitle: 'प्रोफाइल फोटो राख्नुहोस्',
      photoSubtitle: 'अहिले नै क्यामेराबाट फोटो खिच्नुहोस् वा ग्यालरीबाट फोटो अपलोड गरी एप खोल्नुहोस्।',
      takePhotoBtn: 'फोटो खिच्नुहोस्',
      uploadFilePhotoBtn: 'फोटो अपलोड गर्नुहोस्',
      cameraCaptureBtn: 'फोटो क्लिक गर्नुहोस्',
      cameraCancelBtn: 'क्यामेरा बन्द गर्नुहोस्',
      cameraPermissionError: 'क्यामेरा खुल्न सकेन। कृपया ग्यालरीबाट स्पष्ट फोटो अपलोड गर्नुहोस्।',
      createProfileBtn: 'प्रोफाइल बनाउनुहोस् र एप खोल्नुहोस्',
    },
    profileDrawer: {
      cityRides: 'City Rides (सहर यात्रा)',
      cityRidesSub: 'राजमार्ग र फिर्ती गाडी खोज्नुहोस्',
      orderHistory: 'Order History (यात्रा इतिहास)',
      orderHistorySub: 'तपाईंका बुकिङ र पूरा भएका यात्रा',
      notifications: 'Notifications (सूचनाहरू)',
      notificationsSub: 'बुकिङ र गन्तव्य पुगेको सूचना',
      safety: 'Safety (सुरक्षा र SOS)',
      safetySub: 'आपत्कालीन सहयोग र उजुरी',
      settings: 'Settings (सेटिङ र प्रोफाइल)',
      settingsSub: 'प्रोफाइल, मोबाइल OTP, लाइसेन्स र भाषा',
      help: 'Help (सहायता)',
      helpSub: 'एप कसरी चलाउने र सामान्य प्रश्नहरू',
      support: 'Support (सहयोग र सम्पर्क)',
      supportSub: 'KHĀLI BUS टोलीसँग सिधै सम्पर्क गर्नुहोस्',
      admin: 'Admin Console (एडमिन)',
      adminSub: 'प्रमाणीकरण, सवारी सूची र सुरक्षा केस',
      switchToDriver: 'Driver Mode मा जानुहोस्',
      switchToPassenger: 'Passenger Mode मा फर्कनुहोस्',
      currentPassengerMode: 'हाल: यात्रु मोड (Passenger)',
      currentDriverMode: 'हाल: चालक मोड (Driver)',
      editProfile: 'प्रोफाइल सच्याउनुहोस्',
      ratingNew: 'नयाँ चालक',
      ridesUnit: 'यात्रा',
      closeDrawer: 'प्रोफाइल मेनु बन्द गर्नुहोस्',
      legal: 'गोपनीयता र शर्तहरू',
      legalSub: 'Privacy Policy, नियम र खाता मेटाउने अधिकार',
    },
    rating: {
      arrivalBannerTitle: 'के तपाईं आफ्नो गन्तव्यमा राम्ररी पुग्नुभयो?',
      arrivalBannerSubtitle: 'यात्रा पूरा भयो! चालकको सेवा कस्तो लाग्यो स्टार (★) दिनुहोस्।',
      arrivalBannerBtn: 'पुष्टि गरी स्टार दिनुहोस्',
      modalTitle: 'गन्तव्य पुष्टि र चालक मूल्याङ्कन',
      modalSubtitle: 'तपाईंले दिनुभएको स्टार चालकको प्रोफाइलमा बस्नेछ र अरू यात्रुलाई सहयोग पुग्नेछ।',
      arrivedSafelyQuestion: 'तपाईं गन्तव्यमा राम्ररी पुग्नुभयो?',
      arrivedYes: 'हजुर, राम्ररी पुगें',
      arrivedIssue: 'यात्रामा समस्या / सुरक्षा गुनासो छ',
      starsPrompt: 'चालकलाई कति स्टार दिनुहुन्छ?',
      commentLabel: 'छोटो टिप्पणी (ऐच्छिक)',
      commentPlaceholder: 'उदाहरण: गाडी राम्रो, समयमा पुर्‍याउनुभयो...',
      submitBtn: 'स्टार सेभ गर्नुहोस्',
      submittingBtn: 'सेभ हुँदैछ...',
      ratedBadgePrefix: 'तपाईंको स्टार',
      rateNowBtn: 'स्टार दिनुहोस् ★',
      reviewsHeading: 'यात्रुहरूले दिएका स्टार र प्रतिक्रिया',
      noReviewsYet: 'अहिलेसम्म यात्रुबाट स्टार प्राप्त भएको छैन। यात्रा पूरा भएपछि यहाँ देखिनेछ।',
      reportIssueAfterBtn: 'सुरक्षा / SOS रिपोर्ट गर्नुहोस्',
      thankYouSaved: 'धन्यवाद! तपाईंको पुष्टि र स्टार चालकको प्रोफाइलमा सुरक्षित गरियो।',
    },
    helpSupport: {
      helpTitle: 'सहायता र गाइड (Help)',
      helpSubtitle: 'यात्रु र चालकका लागि सरल जानकारी र प्रश्नोत्तर।',
      supportTitle: 'सहयोग र सम्पर्क (Support)',
      supportSubtitle: 'बुकिङ, लाइसेन्स जाँच वा मोबाइल नम्बरबारे समस्या भए हाम्रो टोलीलाई सिधै सन्देश पठाउनुहोस्।',
      supportFormHeading: 'सहयोग सन्देश पठाउनुहोस्',
      supportSubjectPlaceholder: 'विषय (जस्तै: लाइसेन्स जाँच, यात्रा समस्या, OTP सहयोग)',
      supportDescriptionPlaceholder: 'तपाईंको समस्या वा प्रश्न स्पष्ट लेख्नुहोस् (कम्तीमा १० अक्षर)...',
      supportSubmitBtn: 'सहयोग टोलीमा पठाउनुहोस्',
      supportSubmittedMsg: 'तपाईंको सन्देश KHĀLI BUS सहयोग टोलीमा पठाइयो।',
      faq1Q: 'एप खोल्दा कुन मोड खुल्छ?',
      faq1A: 'एप सधैँ यात्रु मोड (Passenger Mode) मा खुल्छ ताकि तुरुन्तै गाडी खोज्न सकियोस्। प्रोफाइल खोलेर तल Driver Mode थिच्दा चालक मोड खुल्छ।',
      faq2Q: 'चालक भएर यात्रा पोस्ट गर्न के चाहिन्छ?',
      faq2A: 'चालकको प्रोफाइल फोटो, लाइसेन्स नम्बर/मिति र फोटो, अनि गाडीको नम्बर प्लेट देखिने फोटो अनिवार्य छ।',
      faq3Q: 'चालकको स्टार रेटिङ कसरी काम गर्छ?',
      faq3A: 'यात्रा पूरा भएपछि यात्रुको एपमा "राम्ररी पुग्नुभयो?" भन्ने सूचना आउँछ। यात्रुले १ देखि ५ स्टार दिएपछि त्यो चालकको प्रोफाइलमा सधैँ देखिन्छ।',
      faq4Q: 'के अहिले अनलाइन पैसा तिर्न अनिवार्य छ?',
      faq4A: 'छैन। eSewa, Khalti र ConnectIPS हाल ऐच्छिक छन्। अनलाइन भुक्तानी बिना नै बुकिङ गरी प्रत्यक्ष नगदमा मिलाउन सकिन्छ।',
      emergencyTitle: 'तत्काल सुरक्षा सहायता चाहियो?',
      emergencyBody: 'यात्राको क्रममा आकस्मिक समस्या परेमा तुरुन्त Safety / SOS पेज खोलेर अलर्ट पठाउनुहोस्।',
      goToSafetyBtn: 'Safety र SOS खोल्नुहोस्',
    },
    driverWorkspace: {
      modeBadge: 'चालक मोड (Driver Mode)',
      subtitle: 'जाने वा फर्कने यात्रा पोस्ट गर्नुहोस्, गाडीको नम्बर प्लेट फोटो राख्नुहोस् र यात्रुका अनुरोध स्वीकार गर्नुहोस्।',
      switchPassengerBtn: 'यात्रु मोडमा फर्कनुहोस्',
      tabPostTrip: 'यात्रा पोस्ट गर्नुहोस्',
      tabRequests: 'सिट अनुरोधहरू',
      tabVehicles: 'मेरा सवारी',
      tabReviews: 'मेरो स्टार रेटिङ',
      ratingSummaryLabel: 'चालक रेटिङ',
      completedRidesLabel: 'मूल्याङ्कन यात्रा',
      licenceStatusLabel: 'लाइसेन्स',
    },
    rideFlow: {
      ridesAvailableSingular: 'यात्रा उपलब्ध छ',
      ridesAvailablePlural: 'यात्रा उपलब्ध छन्',
      sortByHeading: 'क्रमबद्ध गर्नुहोस्',
      sortEarliest: 'सबैभन्दा छिटो छुट्ने समय',
      sortLowestPrice: 'सबैभन्दा कम भाडा',
      sortHighestRated: 'उच्च स्टार रेटिङ चालक',
      sortRecommended: 'सिफारिस गरिएको',
      departureTimeHeading: 'छुट्ने समय',
      timeBefore06: 'बिहान ०६:०० अघि',
      time06to12: '०६:०० - १२:००',
      time12to18: '१२:०१ - १८:००',
      timeAfter18: 'साँझ १८:०० पछि',
      trustFiltersHeading: 'विश्वास र यात्रा प्रकार',
      filterVerifiedDriver: 'प्रमाणित चालक मात्र',
      filterVerifiedVehicle: 'प्रमाणित सवारी मात्र',
      filterReturnTrips: 'फिर्ती यात्रा मात्र',
      clearFiltersBtn: 'सबै हटाउनुहोस्',
      prevDayBtn: 'अघिल्लो दिन',
      nextDayBtn: 'अर्को दिन',
      allDatesBtn: 'सबै मिति',
      todayLabel: 'आज',
      tomorrowLabel: 'भोलि',
      viewRideBtn: 'हेर्नुहोस् र बुक गर्नुहोस्',
      backToResultsBtn: '← यात्रा सूचीमा फर्कनुहोस्',
      backToDetailsBtn: '← यात्रा विवरणमा फर्कनुहोस्',
      itineraryHeading: 'यात्रा मार्ग र स्टपहरू',
      selectPickupHeading: 'चढ्ने ठाउँ छान्नुहोस्',
      selectDropoffHeading: 'ओर्लने ठाउँ छान्नुहोस्',
      customStopHint: 'तलको स्टपमा थिच्नुहोस् वा आफ्नो चोकको नाम लेख्नुहोस्',
      driverSectionHeading: 'तपाईंको चालक',
      driverTrustEmailPhone: 'इमेल र नेपाली मोबाइल OTP प्रमाणित',
      driverTrustLicence: 'लाइसेन्स र परिचय विवरण पेश गरिएको',
      driverTrustChat: 'अनुरोधपछि एपभित्रै चालकसँग सिधै च्याट',
      vehicleSectionHeading: 'सवारी र नम्बर प्लेट',
      plateLabel: 'नम्बर प्लेट',
      seatsAvailabilityLabel: 'सिट यात्रुका लागि खाली छ',
      continueToBookBtn: 'अगाडि बढ्नुहोस्',
      checkoutHeading: 'बुकिङ विवरण जाँच गर्नुहोस्',
      checkoutSubheading: 'सिट संख्या, चढ्ने/ओर्लने ठाउँ र चालकलाई सन्देश पुष्टि गरेर बुकिङ पठाउनुहोस्।',
      messageDriverHeading: 'चालकलाई सन्देश लेख्नुहोस् (ऐच्छिक)',
      messageDriverPlaceholder: 'जस्तै: म ट्राफिक चोक नजिकै १ सानो झोला लिएर कुरिरहेको हुनेछु।',
      quickMsg1: 'म मुख्य चोकमा कुर्नेछु।',
      quickMsg2: 'मसँग १ सानो झोला मात्र छ।',
      quickMsg3: 'छुट्ने समयभन्दा १० मिनेट अघि नै पुग्नेछु।',
      paymentSummaryHeading: 'भाडा विवरण र भुक्तानी',
      paymentHowItWorks: 'अग्रिम वालेट लक छैन: चालकले स्वीकार गरेपछि प्रत्यक्ष नगद वा eSewa / Khalti / ConnectIPS बाट मिलाउन सकिन्छ।',
      priceBreakdownSeat: 'सिट खर्च साझेदारी',
      priceBreakdownFee: 'प्लेटफर्म सेवा शुल्क',
      priceBreakdownTotal: 'जम्मा रकम',
      freePromoLabel: 'निःशुल्क (सुरुवाती अफर)',
      confirmBookBtn: 'सिट बुक गर्नुहोस्',
      submittingBookBtn: 'बुकिङ अनुरोध पठाउँदैछ...',
      confirmedTitle: 'बुकिङ अनुरोध पठाइयो!',
      confirmedSubtitle: 'तपाईंको सिट अनुरोध चालकसमक्ष स्वीकृतिका लागि पठाइएको छ।',
      nextStepsTitle: 'अब के हुन्छ?',
      nextStep1: 'चालकले तुरुन्तै सूचना प्राप्त गरी तपाईंको सिट पुष्टि गर्नुहुनेछ।',
      nextStep2: 'मेरा यात्रा (My Rides) भित्र गएर चालकसँग सिधै च्याट गरी चढ्ने ठाउँ मिलाउनुहोस्।',
      nextStep3: 'यात्रा गर्दा प्रत्यक्ष नगद वा eSewa / Khalti / ConnectIPS बाट भुक्तानी गर्नुहोस्।',
      goToMyRidesBtn: 'मेरा यात्रा र च्याट खोल्नुहोस्',
      backToSearchBtn: 'अरू यात्रा खोज्नुहोस्',
      scamBannerTitle: 'ठगीबाट सुरक्षित रहन हामीलाई सघाउनुहोस्',
      scamBannerBody: 'KHĀLI BUS एपभित्रै मात्र च्याट गर्नुहोस् र बुकिङ पुष्टि नगरी कसैलाई अग्रिम पैसा नपठाउनुहोस्।',
      scamBannerCta: 'सुरक्षा नियम हेर्नुहोस्',
      yourRidesTab: 'मेरा यात्रु यात्रा',
      driverRequestsTab: 'चालक सिट अनुरोध',
      upcomingTab: 'सक्रिय र आउँदा यात्रा',
      pastTab: 'पूरा भएका र रद्द',
      alreadyBookedBadge: 'बुक भइसक्यो',
      viewBookingBtn: 'बुकिङ हेर्नुहोस्',
      alreadyBookedNoticeTitle: 'तपाईंले यो यात्रा पहिल्यै बुक गरिसक्नुभएको छ',
      alreadyBookedNoticeBody: 'मेरा यात्रा भित्र गएर बुकिङ अवस्था, चालकको फोन नम्बर र च्याट हेर्न सक्नुहुन्छ।',
      driverPhoneLabel: 'चालकको फोन',
      passengerPhoneLabel: 'यात्रुको फोन',
      callNowBtn: 'फोन गर्नुहोस्',
      reachedDestinationBtn: 'गन्तव्यमा पुग्यो · यात्रा पूरा गर्नुहोस्',
      incomingForTripsHeading: 'तपाईंको गाडीमा बुक गर्ने यात्रुहरू',
      noIncomingForTrips: 'हालसम्म कुनै यात्रुले बुक गरेका छैनन्। बुकिङ आउनासाथ यहाँ देखिनेछ।',
    },
    footer: {
      tagline: 'खाली सिटलाई आम्दानीमा बदलौँ! · नेपालभरि सजिलो यात्रा साझेदारी।',
      architectureNote:
        'सहर–सहर तथा फिर्ती यात्रा साझेदारी · नेपाली र English दुवै भाषामा।',
      ipNotice:
        'KHĀLI BUS नेपाल · यात्रु र चालकको सजिलो यात्रा साझेदारी।',
      copyright: '© २०२६ KHĀLI BUS नेपाल।',
      privacyLink: 'गोपनीयता नीति (Privacy Policy)',
      termsLink: 'प्रयोगका शर्तहरू (Terms)',
    },
    legal: {
      privacyTitle: 'गोपनीयता नीति (Privacy Policy)',
      termsTitle: 'प्रयोगका शर्तहरू (Terms & Conditions)',
      subtitle: 'KHĀLI BUS नेपालले यात्रु र चालकको परिचय, मोबाइल नम्बर र यात्रा विवरण कसरी सुरक्षित राख्छ।',
      effectiveNote: 'लागू वर्ष २०२६ · KHĀLI BUS नेपाल। सेटिङबाट जुनसुकै बेला खाता मेटाउन सकिन्छ।',
    },
    pwa: {
      installBtn: 'एप डाउनलोड गर्नुहोस्',
      installShortBtn: 'एप राख्नुहोस्',
      drawerSubtitle: 'मोबाइलको होम स्क्रिनमा KHĀLI BUS सिधै सेभ गर्नुहोस्',
      iosGuideTitle: 'iPhone / iPad मा KHĀLI BUS राख्ने तरिका',
      iosStep1: '१. Safari ब्राउजरको तल वा माथि रहेको Share आइकनमा थिच्नुहोस्।',
      iosStep2: '२. तल स्क्रोल गरी "Add to Home Screen" छान्नुहोस् र Add थिच्नुहोस्।',
      browserGuideTitle: 'ब्राउजरबाट KHĀLI BUS एप डाउनलोड गर्ने तरिका',
      browserStep1: '१. Chrome वा Edge ब्राउजरको मेनु (⋮) वा एड्रेस बारमा रहेको Install आइकन थिच्नुहोस्।',
      browserStep2: '२. "Install app" वा "Add to Home screen" मा थिचेर मोबाइलमा एप जस्तै चलाउनुहोस्।',
      closeBtn: 'बुझेँ',
      offlineBadge: 'अफलाइन मोड — सेभ गरिएको एप डेटा देखाइँदैछ',
    },
  },
};

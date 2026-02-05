export class Selectors {
    // Navigation and main elements
    flightStatusNav = "//span[text()='Flight status']|//a[contains(@href,'flight-status')]";
    findByRoutesBtn = "//input[@value='route']|//button[contains(.,'Find by route')]";
    
    // Location fields with multiple fallbacks
    fromField = "//input[contains(@name,'From') or @name='abcFormFieldElement40']|//input[contains(@placeholder,'From')]";
    chooseoptionfromfield = "//*[text()='From']//following::div[contains(@class,'ripple-wrapper')]|//div[contains(@class,'from-location-dropdown')]";
    toField = "//input[contains(@name,'To') or @id='abcFormFieldElement41']|//input[contains(@placeholder,'To')]";
    chooseoptiontofield = "//*[text()='To']//following::div[contains(@class,'ripple-wrapper')][1]|//div[contains(@class,'to-location-dropdown')]";
    
    // Date selection
    dateField = "//div[contains(@class,'date-picker')]|//div[contains(@class,'abc-form-element-combobox')]";
    dateSelectable = "//ul[@aria-label='Departure date']//li[1]|//div[contains(@class,'calendar-day')]";
    
    // Action buttons
    searchButton = "//button[contains(.,'Search')]|//span[contains(@class,'ac-button-text')]";
    
    // Filters
    stopsDropdown = "//div[@aria-label='Stops']|//button[contains(.,'Stops')]";
    noStopsOptionText = "//input[@value='global.stopsFilterNoStops']|//label[contains(.,'No stops')]";
    
    // Utilities
    closeicon = "//*[@class='icon icon-close']|//button[@aria-label='Close']";
    
    // Flight details
    flightDetails = "//div[contains(@class,'flight-details')]";
    flightStatus = "//div[contains(@class,'flight-status')]";
    flightDuration = "//div[contains(@class,'duration')]";
    flightDistance = "//div[contains(@class,'distance')]";

    // Event Registration selectors
    registerEventLink = "//a[text()='Reg your event']";
    industryTypeDropdown = "//select[@id='industryType']";
    consultingOption = "//select[@id='industryType']/option[@value='1']";
    titleDropdown = "//select[@id='tittleselect']";
    titleOption = "//select[@id='tittleselect']//option[@value='1']";
    firstNameInput = "//input[@name='strContactFirstName']";
    lastNameInput = "//input[@name='strContactLastName']";
    emailInput = "//input[@name='strEmailAddress']";
    addressInput = "//input[@name='strAddress1']";
    telephoneInput = "//input[@name='strTelephone']";
    eventNameInput = "//input[@name='strMeetingName']";
    cityInput = "//input[@name='strMeetingCity']";
    startDateInput = "//input[@id='startdate']";
    endDateInput = "//input[@id='enddate']";
    passengersInput = "//input[@name='strAllocation']";
    termsCheckbox = "//input[@name='blConfirmInformation']";
    continueButton = "//input[@name='continue']";
    confirmButton = "//button[contains(text(),'Confirm Registration')]";
    doneButton = "//button[contains(text(),'Done')]";
}
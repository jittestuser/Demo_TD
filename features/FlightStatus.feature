Feature: Check the Flight status based on route
 
  Scenario Outline: Positive Scenario
    Given user navigates to "<url>"
    When user clicks on Flight status
    And user clicks on Find by Routes
    And user enters "<departure_location>" as the departure location
    And user enters "<arrival_location>" as the arrival location
    And user clicks on the date dropdown
    And user chooses the date of the flight
    And user clicks on the Search button
    And user clicks on the Stops dropdown
    And user selects the No stops option
    # And user clicks on the target flight
    # And user verifies the flight status is On time
    # And user records the duration of the flight
    # And user records the distance of travel
 
  Examples:
    | url| departure_location| arrival_location|              
    | https://www.aircanada.com/home/ca/en/aco/flight-status  |YYZ|YUL|
I want to build an interactive table that contains two sections:
The first section is called "Stations" and has two columns: "Start" and "End".
The second sectino is called "Cross-slope (%)" and has two columns: "Current" and "Desired". "Current" is calculated based on the "Start" and "End" values. For our purposes, just fill the Current box with dummy data with numbers between 1.000 and 2.500.
These two sections should be side by side.Each item in the table is contained in a box.

To start:
• there should be only one row
• the "Start" box should contain this data: 1 + 600.00
• the "End" box should contain this data: 1 + 620.00 
• the "Current" box should contain this data: 0.009
• we will always leave the "Desired" box empty for now

There should be icons for Undo and Add in the top right above everything else.
 
The first row "Start" box should always be uneditable and always contain the data: 1 + 600.00. The last row "End" box should always be uneditable and always contain the data: 1 + 620.00. All other Start and End boxes should be editable. 

The Current boxes are never editable. The Desired boxes are always editable.

Pressing the Add icon:
Should add a new row below the current row. 
The newly added row's End box, since it is the last row End box, should always be uneditable and always contain the data: 1 + 620.00. The newly added row's Start box should be editable, be empty, and be highlighted with a blue border. The prior row's End box should be empty and highlighted with a blue border. The Current box in both the newly added and prior rows should be blank, since we don't know the values of Start and End yet. 
When the user enters a value in either the Start or End box, populate the same value in the other box. 
Next, unhighlight those two boxes and display a number in the Current box. 

If the user presses the Undo icon:
Should undo the last action. If the last action was to add a new row, delete the new row. If the last action was to enter a value in a box, delete the value in the box.

I have images you can use to reference what I want. 



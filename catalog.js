import {services} from './data.js'
export const pages = {
 solutions:'Solutions', industries:'Industries', services:'Services',
 brands:'Brands', clients:'Clients', about:'About Us', contact:'Contact'
}
const extra = [
 ['structured-cabling','Structured cabling','Map each desk, camera and meeting room to a labelled rack connection.','Start with a floor plan and mark existing outlets. Group new cable runs by destination and reserve ports for future workstations.',0],
 ['managed-wifi','Managed Wi-Fi','Give visitors internet access while keeping staff devices on a separate network.','Mark meeting areas and busy work zones on your plan. Estimate simultaneous connections in each space to guide access point placement.',0],
 ['biometrics','Biometric attendance','Bring clock-in records from site entrances into HR.','A local computer passes attendance records to the cloud application. Match reader IDs to employee profiles so HR can review each shift.',5],
 ['public-address','Public address systems','Send announcements to selected areas of the building.','Group speakers by floor or work area. Decide which microphones should reach a single zone and which need to reach the whole site.',3],
 ['interactive-displays','Interactive displays','Share presentations with people in the room and online.','Choose a display position that keeps content visible from the back row. Plan camera placement and room controls around the presenter.',4],
 ['leave','Leave management','Review leave requests alongside attendance.','Use employee profiles to check time off against clock-in records. Resolve missing entries before the payroll team reviews the month.',5]
]
const slugs=['networks','cctv','access','voice','conferencing','hr','payroll','tasks','crm']
export const solutions=services.map(([title,summary,detail],i)=>[slugs[i],title,summary,detail,i]).concat(extra)
const industries=[
 ['offices','Corporate offices','Connect meeting rooms and control access to staff areas.','A visitor can join guest Wi-Fi in reception while employees use a separate network for calls and presentations. Identify restricted doors and shared rooms on the office plan.',[10,2,4]],
 ['manufacturing','Manufacturing','Coordinate shift changes and announcements across the factory.','Place readers at staff entrances and review attendance by shift. Divide the floor into speaker zones so supervisors can address one production area at a time.',[11,12,1]],
 ['sales','Sales teams','Keep account history and next steps together.','After a customer call, assign the next follow-up to a named team member. Managers can check outstanding tasks during a weekly pipeline review.',[8,7,4]],
 ['service','Service teams','Track customer requests from the first call through completion.','Record the request against the customer profile. Assign an owner and deadline, then review unresolved requests before the next customer update.',[8,7,3]],
 ['multi-site','Multi-site operations','Coordinate office and factory teams across locations.','Review site attendance in one HR application and connect remote teams through conference rooms. List the readers and network equipment already installed at each site.',[5,4,0]]
]
const work=[
 ['elv','ELV system planning','Plan cabling, cameras and access points together.','Mark doors, work areas and equipment racks on a floor plan. Identify shared cable routes and decide where extra connections will be needed.',[9,1,2]],
 ['network-design','Network design','Separate staff, visitor and equipment traffic.','Inventory existing switches and wireless access points. Group devices by the resources they need and plan capacity for new rooms.',[0,10,9]],
 ['integration','Systems integration','Connect attendance devices with business software.','Trace one employee record from the entrance reader through HR review to payroll. Identify where IDs, leave and overtime need reconciliation.',[11,14,6]],
 ['meeting-rooms','Meeting room integration','Plan video, audio and shared displays around the room.','Review seating, sight lines and how presenters connect. Walk through a hybrid meeting from joining a call to sharing a document.',[4,13,3]],
 ['workflows','Business workflow planning','Translate everyday tasks into a shared process.','Choose a recurring customer request. Identify the person responsible at each step, the information they need and how the team records completion.',[8,7,5]]
]
export const groups={solutions,industries,services:work}
export const info={
 brands:['Equipment compatibility','Planning around existing devices','Share the make and model of your switches, cameras, recorders and attendance readers. Include the software you use today and which devices you want to retain. We can use that inventory to discuss integration options.',[0,1,11]],
 clients:['Client needs','Who we work with','Facilities teams plan doors and camera coverage. IT teams manage devices and networks. HR teams review attendance and payroll. A joint project brief helps each team identify where information changes hands.',[2,0,6]],
 about:['AstraNex Solutions (Pvt) Ltd','How we plan a project','AstraNex Solutions (Pvt) Ltd designs workplace networks, security systems and business software. We begin with your existing equipment and workflows, identify what can stay in place and plan each phase around daily operations.',[9,2,5]],
 contact:['Plan your project','Project enquiry','Tell us about your site, your team and the systems you already use. Include the number of locations and any equipment you want to keep.',[]]
}

# Analytics Bursting — prototype content

Source: [personalized-distribution-prototype](https://personalized-distribution-prototype.zoho-4331.chatgpt.site/), which opens the live prototype at [analytics-bursting.zoho-4331.chatgpt.site](https://analytics-bursting.zoho-4331.chatgpt.site/).

This file records the prototype’s screens and copy. It is the content reference for the dashboard bursting flow. The prototype is a functional mock: nothing is saved and no email is sent.

Workspace in the prototype: **Bug Tracker**. Opened dashboard: **Bug Status Dashboard**.

---

## Where it is opened

Left rail: Explorer, Dashboards, Settings.

On the dashboard, the header action is **Analytics Bursting**. Its menu is:

- **+ Create bursting schedule**
- Existing schedules, each with a recipient count
- **Manage bursting schedules**

Existing schedules in that menu:

| Name | Recipients |
|---|---:|
| Weekly team summary | 156 |
| Monthly bug overview | 248 |
| Critical bugs — Platform | 124 |
| Engineering leads update | 182 |
| Open bugs by assignee | 325 |
| Mobile team digest | 138 |
| Project health report | 210 |

Settings is a workspace settings list. **Analytics Bursting** sits under Shared Details, after Email Schedules. The settings list also includes General, Resources, Format, Color Palettes, Grid Options, Manage Users, Manage Groups, Manage Tags, Variables, Slideshows, Alerts, Manage Data Archives, and Backup and Restore.

---

## Settings — Analytics Bursting

Title: **Analytics Bursting**.

Two modes: **By Names** and **By Views**.

Filters:

- Status: All statuses, On, Off
- Last Schedule: All results, Success, Failed
- **Clear filters**

Table columns: Bursting schedule name, Dashboard, Schedules Consumed, Last run, Next schedule, Status, Action.

Empty filter result: **No matching items found.**

The same screen can switch to **Email Schedules**. That table uses **Schedule name** instead of Bursting schedule name. Email Schedules is a separate list and is not the bursting flow.

Schedules consumed is `2 × (unique rows − invalid or empty rows)`.

Saved bursting records:

| Name | Dashboard | Recipients | Format | HTML mode | Last | Next |
|---|---|---:|---|---|---|---|
| Weekly team summary | Bug Status Dashboard | 156 | PDF | Inline | Success | 12 Oct 2026, 14:20 IST |
| Monthly bug overview | Bug Status Dashboard | 248 | HTML | Inline | Success | 1 Nov 2026, 09:00 IST |
| Critical bugs — Platform | Bug Status Dashboard | 124 | PDF | Inline | Failed | 12 Oct 2026, 14:20 IST |
| Engineering leads update | Engineering Dashboard | 182 | HTML | Inline | Success | 12 Oct 2026, 14:20 IST |
| Open bugs by assignee | Engineering Dashboard | 325 | PDF | Attachment | Success | 12 Oct 2026, 14:20 IST |
| Mobile team digest | Mobile Dashboard | 138 | HTML | Inline | Success | 12 Oct 2026, 14:20 IST |
| Project health report | Project Health Dashboard | 210 | PDF | Inline | Success | 12 Oct 2026, 14:20 IST |

One email schedule sits beside them and is not a bursting schedule: **Daily Bug Summary**, Bug Status Dashboard, 125 recipients, 60 schedules consumed, Success, next 12 Oct 2026, 09:00 IST.

---

## Schedule details

Opened from a schedule name. Title: **Bursting schedule: {name}**.

- View name, with the dashboard or report
- **View Details** opens the recipient list
- Recipients: `{count} unique recipients`
- Recipient source table: Team Members
- Email Column: Email
- Schedules Consumed
- Format: PDF, or `HTML · Inline` / `HTML · Attachment`
- Last Schedule, Next Schedule (or **Paused**), Status (**Active** or **Paused**)
- Schedule summary
- Created by: Alex Morgan
- Modified by: Alex Morgan
- **Close** and **Edit**

### Recipient list

Back control, title **Recipients**, subtitle **{n} unique recipients**.

Search: **Search recipients**. Column: **Email**.

Sample addresses: ravi@example.com, priya@example.com, alex@example.com, maya.patel@example.com, jon.bell@example.com, sofia.reyes@example.com.

Empty search: **No matching recipients found.**

**Close** returns to the details.

---

## Create and edit

Create title: **Create bursting schedule**.  
Edit title: **Edit bursting schedule**.  
Supporting line: **Send each recipient a dashboard or report tailored to them.**

Steps:

1. Views & Recipients
2. Personalization
3. Email Settings & Schedule
4. Review

Footer: **Cancel**, **Previous** (after step 1), **Next**. On step 4 the forward action creates the schedule. Cancel asks: **Cancel setup? Your changes in this bursting schedule will be discarded.**

Default name: **Bug Status Dashboard - Bursting schedule**.

### 1. Views & Recipients

**Bursting schedule details**

- Bursting schedule name, required
- **Add a description** (optional, collapsed until opened)

**Select a view for bursting**

Searchable list. Dashboards: Bug Status Dashboard, Engineering Dashboard, Mobile Dashboard, Project Health Dashboard. Reports: Open Bugs by Assignee, Critical Bugs Report, Monthly Resolution Report.

Helper under the field: **Selected dashboard: Bug Status Dashboard** (or the chosen report). No match: **No matching views found.**

**Recipients**

- Source Table for Recipients: **Team Members**, **Engineering Leads**. No match: **No matching tables found.**
- Email Column, required: **Email**, **Work Email**, **Alternate Email**

Counts for Team Members:

- 150 total rows in the selected table
- 135 unique users found
- 12 email addresses found in more than one row
- 3 rows with no email addresses

The step-1 layout groups the two recipient dropdowns on one row, with the count cards underneath.

### 2. Personalization

Title: **Personalization**.  
Line: **Define which dashboard data each recipient sees.**

**Map Dashboard Variables to the Recipient Table**  
Line: **Map each dashboard variable to a column in the selected recipient table.**

Columns: **Variable Name**, **Column Name**.

Variables come from `{tokens}` in the subject and message, plus Team, Department, Region, and Project Name. System values are not mapped: Dashboard Name, Workspace Name, Delivery Date.

Each column picker has:

- Choose a column
- Table columns (the source table’s columns)
- Other options: **Leave as Empty**, **Use Default Value**

If a variable name matches a table column, that column is preselected.

Empty mapping list: **No variables to map.**

**Filter dashboard for each recipient**  
Line: **Combine conditions using AND or OR.**

Empty: **No filters added. Each recipient will receive the dashboard without recipient-specific filtering.**

**+ Add Condition** adds a numbered row:

| Part | Options |
|---|---|
| Dashboard field | Grouped: Bugs (Assignee ID, Team, Status, Project ID), Projects (Project ID, Project Name, Team), Team Members (Assignee ID, Name, Team) |
| Condition | is, is not |
| Value type | Recipient field, Fixed value |
| Value | A recipient-table column, or a fixed value. Fixed-value placeholder: **e.g. Open** |
| Join | AND or OR, on every row except the last |
| Remove | Removes that condition |

Footer of the filter block: **Condition Expression:** then the expression (for example `1 AND 2`) or **No conditions added.** An **Edit** action sits beside the expression.

### 3. Email Settings & Schedule

Title: **Email Settings & Schedule**.  
Line: **Compose the email, choose a delivery format, and set the schedule.**

**Email content**  
Line: **Use fields to personalize the subject and message.**

- Subject, required. **Insert field** menu.
- Message. **Insert field** menu.

Insert field groups:

- System fields: Dashboard Name, Workspace Name, Delivery Date
- Table fields: Name, Email, Work Email, Alternate Email, Assignee ID, Team, Report Month, Department, Region, Project Name
- Analytics Views: Reports, Dashboards

Default message:

```
Hi {Name},

Here is your personalized copy of {Dashboard Name} for {Report Month}.

Regards,
Bug Tracker Team
```

System values used when a token is resolved: Dashboard Name = the selected view, Workspace Name = Bug Tracker, Delivery Date = November 1, 2026.

**Delivery format**  
Line: **Choose how each personalized dashboard is delivered.**

- Format: **PDF** or **HTML**
- When HTML is chosen, **HTML delivery**: **Inline (within the email body)** or **Attachment**

**Schedule**  
Line: **Choose when this bursting schedule is sent.**

- **Schedule bursting**
- Schedule: Weekly, Monthly, Daily
- Every: 1, 2, 3, or 4, with the unit Days, Weeks, or Months
- Weekly days: SUN, MON, TUE, WED, THU, FRI, SAT
- Monthly: Day of month, 1–28
- Time: hours 00–23 and minutes 00–59. Default 14:20
- Time Zone, with **Change**. Shown as **(GMT+5:30) India Standard Time (Asia/Kolkata)**. Choices: Asia/Kolkata, UTC, America/New_York

Preview line: **Email will be sent Weekly on Monday at 14:20 IST**.

### 4. Review

Title: **Review**.  
Line: **Check the details before creating.**

**Bursting schedule** summary:

- Name
- View, with its type (Dashboard or Report)
- Recipients, as unique users
- Format (PDF, or HTML with Inline or Attachment)
- Schedule sentence

**Send test mail**  
Line: **Select a recipient to test their bursting schedule. The test email will be sent to you.**

- Recipient: **Select an email address**, then the unique emails from the chosen column
- **Send test mail to me**

Result: **Test email simulated — no email sent.**

---

## Success

Title: **Bursting schedule created**.

Body: **This is a prototype confirmation. No bursting schedule was saved and no emails were sent.**

The created name is shown. **Back to review** returns to step 4.

---

## Manage list

Title: **Your bursting schedules** (the in-flow heading is also written as **Manage bursting schedules**).

Line: **Select a bursting schedule to edit.**

Each row is the schedule name, its recipient count, and **Edit**. **Close** leaves the list.

---

## Validation and empty states

| Situation | Copy |
|---|---|
| Step 1 missing name, view, or source table | Please complete the required fields. |
| View is not in the list | Choose a dashboard or report from the list. |
| Source table is not in the list | Choose a recipient source table from the list. |
| A filter row has an empty value | Complete or remove the unfinished dashboard filter. |
| Step 3 missing subject | Please complete the required fields. |
| Monthly day outside 1–28 | Choose a day from 1 to 28. |
| View search with no hit | No matching views found. |
| Table search with no hit | No matching tables found. |
| No filters | No filters added. Each recipient will receive the dashboard without recipient-specific filtering. |
| No conditions in the expression | No conditions added. |
| Recipient search with no hit | No matching recipients found. |
| Settings filter with no hit | No matching items found. |
| No variables left to map | No variables to map. |

---

## Sample recipient data

Source tables:

- **Team Members** columns: Name, Email, Work Email, Alternate Email, Assignee ID, Team, Report Month, Department, Region, Project Name
- **Engineering Leads** columns: Name, Email, Work Email, Alternate Email, Team, Report Month, Department, Region, Project Name

Named people: Ravi Kumar (ravi@example.com, Platform), Priya Shah (priya@example.com, Engineering), Alex Chen (alex@example.com, Platform). The rest are generated team members. Work email uses `@zylker.example`. Alternate email uses `.alternate@example.com`. Three extra rows have no email. Twelve rows are duplicated so the duplicate count is 12.

Dashboard tables used only as filter fields:

- Bugs: Assignee ID, Team, Status, Project ID
- Projects: Project ID, Project Name, Team
- Team Members: Assignee ID, Name, Team

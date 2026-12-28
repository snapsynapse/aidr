# examples/

| Record | Real? | What it shows |
|---|---|---|
| [AIDR-0001](AIDR-0001-spin-out-aidr-from-turnfile.md) | Yes | The decision to create this project: one position, arbitrated |
| [AIDR-9001](AIDR-9001-weekly-backups.md) | No, made up | A superseded record, with its objection and original arbitration intact |
| [AIDR-9002](AIDR-9002-daily-backups.md) | No, made up | The record that replaced it |

AIDR-9001 and AIDR-9002 are specimens. They are numbered far from this repository's own sequence so nobody mistakes them for governance records.
To supersede a decision, write the new record first. Then change only `status` and `superseded_by` in the old one.

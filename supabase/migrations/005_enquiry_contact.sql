alter table enquiries
 add column name text check(char_length(name)<=80),
 add column phone text check(phone ~ '^[0-9]{10,15}$');

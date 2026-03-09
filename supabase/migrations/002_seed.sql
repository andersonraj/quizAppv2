insert into public.departments (id, name)
values
  (gen_random_uuid(), 'CTS'),
  (gen_random_uuid(), 'CITS')
on conflict (name) do nothing;

with dept as (
  select id, name from public.departments
)
insert into public.trades (department_id, name, slug)
select d.id, t.name, t.slug
from dept d
join (
  values
    ('CTS', 'Electrical Systems', 'cts-electrical'),
    ('CTS', 'Automotive Service', 'cts-automotive'),
    ('CTS', 'Welding Technology', 'cts-welding'),
    ('CTS', 'Carpentry Basics', 'cts-carpentry'),
    ('CTS', 'HVAC Fundamentals', 'cts-hvac'),
    ('CITS', 'Network Administration', 'cits-network'),
    ('CITS', 'Software Development', 'cits-software'),
    ('CITS', 'Cybersecurity', 'cits-cyber'),
    ('CITS', 'Cloud Operations', 'cits-cloud'),
    ('CITS', 'Data Analytics', 'cits-data')
) as t(dept_name, name, slug)
on d.name = t.dept_name
on conflict (slug) do nothing;

with trade_rows as (
  select id, name from public.trades
)
insert into public.units (trade_id, name, order_index)
select t.id, u.name, u.order_index
from trade_rows t
join (
  values
    ('Electrical Systems', 'Safety & Tools', 1),
    ('Electrical Systems', 'Circuits 101', 2),
    ('Electrical Systems', 'Wiring Standards', 3),
    ('Electrical Systems', 'Motors & Controls', 4),
    ('Electrical Systems', 'Diagnostics', 5),
    ('Automotive Service', 'Shop Safety', 1),
    ('Automotive Service', 'Engine Basics', 2),
    ('Automotive Service', 'Electrical Systems', 3),
    ('Automotive Service', 'Brakes & Suspension', 4),
    ('Automotive Service', 'Diagnostics', 5),
    ('Welding Technology', 'Safety & PPE', 1),
    ('Welding Technology', 'Weld Types', 2),
    ('Welding Technology', 'Materials', 3),
    ('Welding Technology', 'Blueprint Reading', 4),
    ('Welding Technology', 'Inspection', 5),
    ('Carpentry Basics', 'Site Safety', 1),
    ('Carpentry Basics', 'Measuring & Layout', 2),
    ('Carpentry Basics', 'Framing', 3),
    ('Carpentry Basics', 'Finishing', 4),
    ('Carpentry Basics', 'Blueprint Reading', 5),
    ('HVAC Fundamentals', 'Safety & Codes', 1),
    ('HVAC Fundamentals', 'Thermodynamics', 2),
    ('HVAC Fundamentals', 'Controls', 3),
    ('HVAC Fundamentals', 'Troubleshooting', 4),
    ('HVAC Fundamentals', 'Maintenance', 5),
    ('Network Administration', 'Networking Basics', 1),
    ('Network Administration', 'Routing & Switching', 2),
    ('Network Administration', 'Wireless', 3),
    ('Network Administration', 'Network Security', 4),
    ('Network Administration', 'Troubleshooting', 5),
    ('Software Development', 'Programming Basics', 1),
    ('Software Development', 'Web Fundamentals', 2),
    ('Software Development', 'Databases', 3),
    ('Software Development', 'APIs', 4),
    ('Software Development', 'Testing', 5),
    ('Cybersecurity', 'Security Principles', 1),
    ('Cybersecurity', 'Threats & Attacks', 2),
    ('Cybersecurity', 'Identity & Access', 3),
    ('Cybersecurity', 'Monitoring', 4),
    ('Cybersecurity', 'Incident Response', 5),
    ('Cloud Operations', 'Cloud Concepts', 1),
    ('Cloud Operations', 'Networking in Cloud', 2),
    ('Cloud Operations', 'Compute & Storage', 3),
    ('Cloud Operations', 'Monitoring', 4),
    ('Cloud Operations', 'Cost Management', 5),
    ('Data Analytics', 'Data Foundations', 1),
    ('Data Analytics', 'Spreadsheets', 2),
    ('Data Analytics', 'SQL Basics', 3),
    ('Data Analytics', 'Visualization', 4),
    ('Data Analytics', 'Reporting', 5)
) as u(trade_name, name, order_index)
on t.name = u.trade_name
on conflict (trade_id, name) do nothing;

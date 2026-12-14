-- Run after schema.sql. Sample data for demos.
insert into public.events (title, description, category, venue, starts_at, registration_deadline, registration_url) values
('Hack the Campus 2026', '24-hour hackathon open to all departments. Teams of 2 to 4.', 'Hackathon', 'Main Auditorium', now() + interval '5 days', now() + interval '3 days', 'https://example.com/hack'),
('Design Sprint Workshop', 'Hands-on UI/UX workshop with industry mentors.', 'Workshop', 'Seminar Hall 2', now() + interval '2 days', now() + interval '1 day', 'https://example.com/design'),
('Inter-College Quiz', 'General knowledge quiz, 3 rounds, prizes for top 3.', 'Quiz', 'Block C Room 101', now() + interval '8 days', now() + interval '6 days', 'https://example.com/quiz'),
('Placement Talk: Cloud Careers', 'Alumni talk on cloud roles and how to prepare.', 'Talk', 'Online', now() + interval '1 day', now() + interval '10 hours', 'https://example.com/talk');

insert into public.offers (event_id, title, description, partner_name, discount_text, valid_until)
select id, 'Free Coffee Combo', 'Valid at campus cafe on any weekday.', 'Campus Cafe', '100% off combo', now() + interval '60 days'
from public.events where title = 'Hack the Campus 2026';

-- To make yourself an admin after registering in the app:
-- update public.profiles set role = 'admin' where roll_no = 'YOUR_ROLL_NO';

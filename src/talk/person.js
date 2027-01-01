// Where he can be reached. These stand nowhere else in the code.
export const person = {
  name: 'Gurdit',
  email: 'gurditsinghsachdev@gmail.com',
  whatsapp: '919501581452',
  phone: '+919501581452',
  phoneShown: '+91 95015 81452',
  linkedin: 'https://www.linkedin.com/in/gurdit-s-444726118',
  github: 'https://github.com/Gurdiiit',
};
// the same three ways as links; WhatsApp opens with a first word already written
export const reach = {
  whatsapp: `https://wa.me/${person.whatsapp}?text=${encodeURIComponent(`Hi ${person.name},`)}`,
  email: `mailto:${person.email}`,
  call: `tel:${person.phone}`,
};

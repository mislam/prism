/**
 * Bangladesh Administrative Divisions
 * District to Thana mapping
 */

import React, { memo, useCallback, useMemo } from "react"

import { View } from "react-native"

import { Picker, type PickerItem } from "./picker"
import { Text } from "./text"

export type Thana = [string, string] // [english, bangla]

export interface District {
	name: [string, string] // [english, bangla]
	thanas: Thana[]
}

// Main data structure - Direct district to thana mapping
const DISTRICTS: District[] = [
	{
		name: ["Bagerhat", "বাগেরহাট"],
		thanas: [
			["Bagerhat Sadar", "বাগেরহাট সদর"],
			["Chitalmari", "চিতলমারী"],
			["Fakirhat", "ফকিরহাট"],
			["Kachua", "কচুয়া"],
			["Mollahat", "মোল্লাহাট"],
			["Mongla", "মংলা"],
			["Morrelganj", "মোড়েলগঞ্জ"],
			["Rampal", "রামপাল"],
			["Sarankhola", "শরণখোলা"],
		],
	},
	{
		name: ["Bandarban", "বান্দরবান"],
		thanas: [
			["Alikadam", "আলীকদম"],
			["Bandarban Sadar", "বান্দরবান সদর"],
			["Lama", "লামা"],
			["Naikhongchhari", "নাইক্ষ্যংছড়ি"],
			["Rowangchhari", "রোয়াংছড়ি"],
			["Ruma", "রুমা"],
			["Thanchi", "থানচি"],
		],
	},
	{
		name: ["Barguna", "বরগুনা"],
		thanas: [
			["Amtali", "আমতলী"],
			["Bamna", "বামনা"],
			["Barguna Sadar", "বরগুনা সদর"],
			["Betagi", "বেতাগী"],
			["Patharghata", "পাথরঘাটা"],
			["Taltali", "তালতলী"],
		],
	},
	{
		name: ["Barishal", "বরিশাল"],
		thanas: [
			["Agailjhara", "আগৈলঝাড়া"],
			["Babuganj", "বাবুগঞ্জ"],
			["Bakerganj", "বাকেরগঞ্জ"],
			["Banaripara", "বানারীপাড়া"],
			["Gouronadi", "গৌরনদী"],
			["Hizla", "হিজলা"],
			["Kotwali", "কোতয়ালী"],
			["Mehendiganj", "মেহেন্দিগঞ্জ"],
			["Muladi", "মুলাদী"],
			["Wazirpur", "উজিরপুর"],
		],
	},
	{
		name: ["Bhola", "ভোলা"],
		thanas: [
			["Bhola Sadar", "ভোলা সদর"],
			["Borhanuddin", "বোরহানউদ্দিন"],
			["Char Fasson", "চর ফ্যাশন"],
			["Dakshin Aicha", "দক্ষিণ আইচা"],
			["Daulatkhan", "দৌলতখান"],
			["Lalmohan", "লালমোহন"],
			["Manpura", "মনপুরা"],
			["Shashivushon", "শশীভূষণ"],
			["Tazumuddin", "তজমুদ্দিন"],
		],
	},
	{
		name: ["Bogura", "বগুড়া"],
		thanas: [
			["Adamdighi", "আদমদীঘি"],
			["Bogura Sadar", "বগুড়া সদর"],
			["Dhunat", "ধুনট"],
			["Dhupchancia", "দুপচাঁচিয়া"],
			["Gabtali", "গাবতলী"],
			["Kahaloo", "কাহালু"],
			["Nandigram", "নন্দীগ্রাম"],
			["Sariakandi", "সারিয়াকান্দি"],
			["Shajahanpur", "শাজাহানপুর"],
			["Sherpur", "শেরপুর"],
			["Shibganj", "শিবগঞ্জ"],
			["Sonatola", "সোনাতলা"],
		],
	},
	{
		name: ["Brahmanbaria", "ব্রাহ্মণবাড়িয়া"],
		thanas: [
			["Akhaura", "আখাউড়া"],
			["Ashuganj", "আশুগঞ্জ"],
			["Banchharampur", "বাঞ্ছারামপুর"],
			["Bijoynagar", "বিজয়নগর"],
			["Brahmanbaria Sadar", "ব্রাহ্মণবাড়িয়া সদর"],
			["Kasba", "কসবা"],
			["Nabinagar", "নবীনগর"],
			["Nasirnagar", "নাসিরনগর"],
			["Sarail", "সরাইল"],
		],
	},
	{
		name: ["Chandpur", "চাঁদপুর"],
		thanas: [
			["Chandpur Sadar", "চাঁদপুর সদর"],
			["Faridganj", "ফরিদগঞ্জ"],
			["Haimchar", "হাইমচর"],
			["Haziganj", "হাজীগঞ্জ"],
			["Kachua", "কচুয়া"],
			["Launch Ghat", "লঞ্চঘাট"],
			["Matlab North", "মতলব উত্তর"],
			["Matlab South", "মতলব দক্ষিণ"],
			["Shahrasti", "শাহরাস্তি"],
		],
	},
	{
		name: ["Chapainawabganj", "চাঁপাইনবাবগঞ্জ"],
		thanas: [
			["Bholahat", "ভোলাহাট"],
			["Chapainawabganj Sadar", "চাঁপাইনবাবগঞ্জ সদর"],
			["Gomastapur", "গোমস্তাপুর"],
			["Nachole", "নাচোল"],
			["Shibganj", "শিবগঞ্জ"],
		],
	},
	{
		name: ["Chattogram", "চট্টগ্রাম"],
		thanas: [
			["Akbar Shah", "আকবর শাহ"],
			["Anwara", "আনোয়ারা"],
			["Bakolia", "বাকলিয়া"],
			["Bandar", "বন্দর"],
			["Banskhali", "বাঁশখালী"],
			["Bayazid Bostami", "বায়েজীদ বোস্তামী"],
			["Bhujpur", "ভূজপুর"],
			["Boalkhali", "বোয়ালখালী"],
			["Chandanaish", "চন্দনাইশ"],
			["Chandgaon", "চান্দগাঁও"],
			["Chawkbazar", "চকবাজার"],
			["Double Mooring", "ডাবল মুরিং"],
			["EPZ", "ইপিজেড"],
			["Fatikchhari", "ফটিকছড়ি"],
			["Halishahar", "হালিশহর"],
			["Hathazari", "হাটহাজারী"],
			["Karnaphuli", "কর্ণফুলী"],
			["Khulshi", "খুলশী"],
			["Kotwali", "কোতোয়ালী"],
			["Lohagara", "লোহাগাড়া"],
			["Mirsharai", "মীরসরাই"],
			["Pahartali", "পাহাড়তলী"],
			["Panchlaish", "পাঁচলাইশ"],
			["Patenga", "পতেঙ্গা"],
			["Patiya", "পটিয়া"],
			["Rangunia", "রাঙ্গুনিয়া"],
			["Raozan", "রাউজান"],
			["Sadarghat", "সদরঘাট"],
			["Sandwip", "সন্দ্বীপ"],
			["Satkania", "সাতকানিয়া"],
			["Sitakunda", "সীতাকুণ্ড"],
			["Zorarganj", "জোরারগঞ্জ"],
		],
	},
	{
		name: ["Chuadanga", "চুয়াডাঙ্গা"],
		thanas: [
			["Alamdanga", "আলমডাঙ্গা"],
			["Chuadanga Sadar", "চুয়াডাঙ্গা সদর"],
			["Damurhuda", "দামুড়হুদা"],
			["Darshana", "দর্শনা"],
			["Jibannagar", "জীবননগর"],
		],
	},
	{
		name: ["Cox's Bazar", "কক্সবাজার"],
		thanas: [
			["Chakaria", "চকরিয়া"],
			["Cox's Bazar Sadar", "কক্সবাজার সদর"],
			["Eidgaon", "ঈদগাঁও"],
			["Kutubdia", "কুতুবদিয়া"],
			["Moheshkhali", "মহেশখালী"],
			["Pekua", "পেকুয়া"],
			["Ramu", "রামু"],
			["Teknaf", "টেকনাফ"],
			["Ukhiya", "উখিয়া"],
		],
	},
	{
		name: ["Cumilla", "কুমিল্লা"],
		thanas: [
			["Bangrabazar", "বাঙ্গরাবাজার"],
			["Barura", "বরুড়া"],
			["Brahmanpara", "ব্রাহ্মণপাড়া"],
			["Burichang", "বুড়িচং"],
			["Chandina", "চান্দিনা"],
			["Chauddagram", "চৌদ্দগ্রাম"],
			["Cumilla Sadar", "কুমিল্লা সদর"],
			["Daudkandi", "দাউদকান্দি"],
			["Debidwar", "দেবীদ্বার"],
			["Homna", "হোমনা"],
			["Kotwali", "কোতয়ালী"],
			["Laksam", "লাকসাম"],
			["Lalmai", "লালমাই"],
			["Meghna", "মেঘনা"],
			["Monohorganj", "মনোহরগঞ্জ"],
			["Muradnagar", "মুরাদনগর"],
			["Nangalkot", "নাঙ্গলকোট"],
			["Sadar South", "সদর দক্ষিণ"],
			["Titas", "তিতাস"],
		],
	},
	{
		name: ["Dhaka City", "ঢাকা শহর"],
		thanas: [
			["Adabor", "আদাবর"],
			["Airport", "বিমানবন্দর"],
			["Badda", "বাড্ডা"],
			["Banani", "বনানী"],
			["Bangshal", "বংশাল"],
			["Bhashantek", "ভাষানটেক"],
			["Cantonment", "ক্যান্টনমেন্ট"],
			["Chawk Bazar", "চকবাজার"],
			["Dakshin Khan", "দক্ষিণ খান"],
			["Darus Salam", "দারুস সালাম"],
			["Demra", "ডেমরা"],
			["Dhanmondi", "ধানমন্ডি"],
			["Gandaria", "গেন্ডারিয়া"],
			["Gulistan", "গুলিস্তান"],
			["Gulshan", "গুলশান"],
			["Hazaribag", "হাজারীবাগ"],
			["Jatrabari", "যাত্রাবাড়ী"],
			["Kadamtali", "কদমতলী"],
			["Kafrul", "কাফরুল"],
			["Kalabagan", "কলাবাগান"],
			["Kamrangirchar", "কামরাঙ্গীরচর"],
			["Khilgaon", "খিলগাঁও"],
			["Khilkhet", "খিলক্ষেত"],
			["Kotwali", "কোতয়ালী"],
			["Lalbagh", "লালবাগ"],
			["Mirpur", "মিরপুর"],
			["Mohammadpur", "মোহাম্মদপুর"],
			["Motijheel", "মতিঝিল"],
			["Mugda", "মুগদা"],
			["New Market", "নিউ মার্কেট"],
			["Pallabi", "পল্লবী"],
			["Paltan", "পল্টন"],
			["Ramna", "রমনা"],
			["Rampura", "রামপুরা"],
			["Rupnagar", "রূপনগর"],
			["Sabujbag", "সবুজবাগ"],
			["Shah Ali", "শাহ আলী"],
			["Shahbag", "শাহবাগ"],
			["Shahjahanpur", "শাহজাহানপুর"],
			["Sher-e-Bangla Nagar", "শেরেবাংলা নগর"],
			["Shyampur", "শ্যামপুর"],
			["Sutrapur", "সূত্রাপুর"],
			["Tejgaon", "তেজগাঁও"],
			["Turag", "তুরাগ"],
			["Uttara", "উত্তরা"],
			["Uttarkhan", "উত্তর খান"],
			["Vatara", "ভাটারা"],
			["Wari", "ওয়ারী"],
		],
	},
	{
		name: ["Dhaka Sub-Urban", "ঢাকা শহরতলী"],
		thanas: [
			["Ashulia", "আশুলিয়া"],
			["Dhamrai", "ধামরাই"],
			["Dohar", "দোহার"],
			["Keraniganj", "কেরানীগঞ্জ"],
			["Nawabganj", "নবাবগঞ্জ"],
			["Savar", "সাভার"],
		],
	},
	{
		name: ["Dinajpur", "দিনাজপুর"],
		thanas: [
			["Biral", "বিরল"],
			["Birampur", "বিরামপুর"],
			["Birganj", "বীরগঞ্জ"],
			["Bochaganj", "বোচাগঞ্জ"],
			["Chirirbandar", "চিরিরবন্দর"],
			["Fulbari", "ফুলবাড়ী"],
			["Ghoraghat", "ঘোড়াঘাট"],
			["Hakimpur", "হাকিমপুর"],
			["Kaharole", "কাহারোল"],
			["Khansama", "খানসামা"],
			["Kotwali", "কোতয়ালী"],
			["Nawabganj", "নবাবগঞ্জ"],
			["Parbatipur", "পার্বতীপুর"],
		],
	},
	{
		name: ["Faridpur", "ফরিদপুর"],
		thanas: [
			["Alfadanga", "আলফাডাঙ্গা"],
			["Bhanga", "ভাঙ্গা"],
			["Boalmari", "বোয়ালমারী"],
			["Charbhadrasan", "চরভদ্রাসন"],
			["Kotwali", "কোতয়ালী"],
			["Madhukhali", "মধুখালী"],
			["Nagarkanda", "নগরকান্দা"],
			["Sadarpur", "সদরপুর"],
			["Shaltha", "সালথা"],
		],
	},
	{
		name: ["Feni", "ফেনী"],
		thanas: [
			["Chhagalnaiya", "ছাগলনাইয়া"],
			["Daganbhuiyan", "দাগনভূঁইয়া"],
			["Feni Sadar", "ফেনী সদর"],
			["Fulgazi", "ফুলগাজী"],
			["Parshuram", "পরশুরাম"],
			["Sonagazi", "সোনাগাজী"],
		],
	},
	{
		name: ["Gaibandha", "গাইবান্ধা"],
		thanas: [
			["Fulchhari", "ফুলছড়ি"],
			["Gaibandha Sadar", "গাইবান্ধা সদর"],
			["Gobindagonj", "গোবিন্দগঞ্জ"],
			["Palashbari", "পলাশবাড়ী"],
			["Sadullapur", "সাদুল্লাপুর"],
			["Saghata", "সাঘাটা"],
			["Sundarganj", "সুন্দরগঞ্জ"],
		],
	},
	{
		name: ["Gazipur", "গাজীপুর"],
		thanas: [
			["Gazipur Sadar", "গাজীপুর সদর"],
			["Joydebpur", "জয়দেবপুর"],
			["Kaliakair", "কালিয়াকৈর"],
			["Kaliganj", "কালীগঞ্জ"],
			["Kapasia", "কাপাসিয়া"],
			["Kashimpur", "কাশিমপুর"],
			["Sreepur", "শ্রীপুর"],
			["Tongi", "টঙ্গী"],
		],
	},
	{
		name: ["Gopalganj", "গোপালগঞ্জ"],
		thanas: [
			["Gopalganj Sadar", "গোপালগঞ্জ সদর"],
			["Kashiani", "কাশিয়ানী"],
			["Kotalipara", "কোটালীপাড়া"],
			["Muksudpur", "মুকসুদপুর"],
			["Tungipara", "টুঙ্গিপাড়া"],
		],
	},
	{
		name: ["Habiganj", "হবিগঞ্জ"],
		thanas: [
			["Ajmiriganj", "আজমিরিগঞ্জ"],
			["Bahubal", "বাহুবল"],
			["Baniachong", "বানিয়াচং"],
			["Chunarughat", "চুনারুঘাট"],
			["Habiganj Sadar", "হবিগঞ্জ সদর"],
			["Lakhai", "লাখাই"],
			["Madhabpur", "মাধবপুর"],
			["Nabiganj", "নবীগঞ্জ"],
			["Shayestaganj", "শায়েস্তাগঞ্জ"],
		],
	},
	{
		name: ["Jamalpur", "জামালপুর"],
		thanas: [
			["Bakshiganj", "বকশীগঞ্জ"],
			["Dewanganj", "দেওয়ানগঞ্জ"],
			["Islampur", "ইসলামপুর"],
			["Jamalpur Sadar", "জামালপুর সদর"],
			["Madarganj", "মাদারগঞ্জ"],
			["Melandaha", "মেলান্দহ"],
			["Sarishabari", "সরিষাবাড়ী"],
		],
	},
	{
		name: ["Jashore", "যশোর"],
		thanas: [
			["Abhaynagar", "অভয়নগর"],
			["Bagharpara", "বাঘারপাড়া"],
			["Benapole Port", "বেনাপোল বন্দর"],
			["Chowgachha", "চৌগাছা"],
			["Jhikargachha", "ঝিকরগাছা"],
			["Keshabpur", "কেশবপুর"],
			["Kotwali", "কোতয়ালী"],
			["Manirampur", "মণিরামপুর"],
			["Sharsha", "শার্শা"],
		],
	},
	{
		name: ["Jhalokati", "ঝালকাঠি"],
		thanas: [
			["Jhalokati Sadar", "ঝালকাঠি সদর"],
			["Kathalia", "কাঠালিয়া"],
			["Nalchhity", "নলছিটি"],
			["Rajapur", "রাজাপুর"],
		],
	},
	{
		name: ["Jhenaidah", "ঝিনাইদহ"],
		thanas: [
			["Harinakunda", "হরিণাকুন্ড"],
			["Jhenaidah Sadar", "ঝিনাইদহ সদর"],
			["Kaliganj", "কালীগঞ্জ"],
			["Kotchandpur", "কোটচাঁদপুর"],
			["Maheshpur", "মহেশপুর"],
			["Shailkupa", "শৈলকুপা"],
		],
	},
	{
		name: ["Joypurhat", "জয়পুরহাট"],
		thanas: [
			["Akkelpur", "আক্কেলপুর"],
			["Joypurhat Sadar", "জয়পুরহাট সদর"],
			["Kalai", "কালাই"],
			["Khetlal", "ক্ষেতলাল"],
			["Panchbibi", "পাঁচবিবি"],
		],
	},
	{
		name: ["Khagrachhari", "খাগড়াছড়ি"],
		thanas: [
			["Dighinala", "দীঘিনালা"],
			["Guimara", "গুইমারা"],
			["Khagrachhari Sadar", "খাগড়াছড়ি সদর"],
			["Laxmichhari", "লক্ষ্মীছড়ি"],
			["Mahalchari", "মহালছড়ি"],
			["Manikchhari", "মানিকছড়ি"],
			["Matiranga", "মাটিরাঙ্গা"],
			["Panchhari", "পানছড়ি"],
			["Ramgarh", "রামগড়"],
		],
	},
	{
		name: ["Khulna", "খুলনা"],
		thanas: [
			["Batiaghata", "বটিয়াঘাটা"],
			["Dacope", "দাকোপ"],
			["Daulatpur", "দৌলতপুর"],
			["Dighalia", "দিঘলিয়া"],
			["Dumuria", "ডুমুরিয়া"],
			["Khalishpur", "খালিশপুর"],
			["Khulna Sadar", "খুলনা সদর"],
			["Koyra", "কয়রা"],
			["Paikgachha", "পাইকগাছা"],
			["Phultala", "ফুলতলা"],
			["Rupsha", "রূপসা"],
			["Terokhada", "তেরখাদা"],
		],
	},
	{
		name: ["Kishoreganj", "কিশোরগঞ্জ"],
		thanas: [
			["Austagram", "অষ্টগ্রাম"],
			["Bajitpur", "বাজিতপুর"],
			["Bhairab", "ভৈরব"],
			["Hossainpur", "হোসেনপুর"],
			["Itna", "ইটনা"],
			["Karimganj", "করিমগঞ্জ"],
			["Katiadi", "কটিয়াদী"],
			["Kishoreganj Sadar", "কিশোরগঞ্জ সদর"],
			["Kuliarchar", "কুলিয়ারচর"],
			["Mithamain", "মিঠামইন"],
			["Nikli", "নিকলী"],
			["Pakundia", "পাকুন্দিয়া"],
			["Tarail", "তাড়াইল"],
		],
	},
	{
		name: ["Kurigram", "কুড়িগ্রাম"],
		thanas: [
			["Bhurungamari", "ভুরুঙ্গামারী"],
			["Char Rajibpur", "চর রাজিবপুর"],
			["Chilmari", "চিলমারী"],
			["Dhushmara", "ঢুষমারা"],
			["Kochakata", "কচাকাটা"],
			["Kurigram Sadar", "কুড়িগ্রাম সদর"],
			["Nageshwari", "নাগেশ্বরী"],
			["Phulbari", "ফুলবাড়ী"],
			["Rajarhat", "রাজারহাট"],
			["Rowmari", "রৌমারী"],
			["Ulipur", "উলিপুর"],
		],
	},
	{
		name: ["Kushtia", "কুষ্টিয়া"],
		thanas: [
			["Bheramara", "ভেড়ামারা"],
			["Daulatpur", "দৌলতপুর"],
			["Islamic University", "ইসলামী বিশ্ববিদ্যালয়"],
			["Khoksa", "খোকসা"],
			["Kumarkhali", "কুমারখালী"],
			["Kushtia Sadar", "কুষ্টিয়া সদর"],
			["Mirpur", "মিরপুর"],
		],
	},
	{
		name: ["Lalmonirhat", "লালমনিরহাট"],
		thanas: [
			["Aditmari", "আদিতমারী"],
			["Hatibandha", "হাতীবান্ধা"],
			["Kaliganj", "কালীগঞ্জ"],
			["Lalmonirhat Sadar", "লালমনিরহাট সদর"],
			["Patgram", "পাটগ্রাম"],
		],
	},
	{
		name: ["Lakshmipur", "লক্ষ্মীপুর"],
		thanas: [
			["Chandragonj", "চন্দ্রগঞ্জ"],
			["Kamalnagar", "কমলনগর"],
			["Lakshmipur Sadar", "লক্ষ্মীপুর সদর"],
			["Raipur", "রায়পুর"],
			["Ramganj", "রামগঞ্জ"],
			["Ramgati", "রামগতি"],
		],
	},
	{
		name: ["Madaripur", "মাদারীপুর"],
		thanas: [
			["Dasar", "ডাসার"],
			["Kalkini", "কালকিনি"],
			["Madaripur Sadar", "মাদারীপুর সদর"],
			["Rajoir", "রাজৈর"],
			["Shibchar", "শিবচর"],
		],
	},
	{
		name: ["Magura", "মাগুরা"],
		thanas: [
			["Magura Sadar", "মাগুরা সদর"],
			["Mohammadpur", "মোহাম্মদপুর"],
			["Shalikha", "শালিখা"],
			["Sreepur", "শ্রীপুর"],
		],
	},
	{
		name: ["Manikganj", "মানিকগঞ্জ"],
		thanas: [
			["Daulatpur", "দৌলতপুর"],
			["Ghior", "ঘিওর"],
			["Harirampur", "হরিরামপুর"],
			["Manikganj Sadar", "মানিকগঞ্জ সদর"],
			["Saturia", "সাটুরিয়া"],
			["Shibalay", "শিবালয়"],
			["Singair", "সিঙ্গাইর"],
		],
	},
	{
		name: ["Meherpur", "মেহেরপুর"],
		thanas: [
			["Gangni", "গাংনী"],
			["Meherpur Sadar", "মেহেরপুর সদর"],
			["Mujibnagar", "মুজিবনগর"],
		],
	},
	{
		name: ["Moulvibazar", "মৌলভীবাজার"],
		thanas: [
			["Barlekha", "বড়লেখা"],
			["Juri", "জুড়ী"],
			["Kamalganj", "কমলগঞ্জ"],
			["Kulaura", "কুলাউড়া"],
			["Moulvibazar Sadar", "মৌলভীবাজার সদর"],
			["Rajnagar", "রাজনগর"],
			["Sreemangal", "শ্রীমঙ্গল"],
		],
	},
	{
		name: ["Munshiganj", "মুন্সিগঞ্জ"],
		thanas: [
			["Gazaria", "গজারিয়া"],
			["Louhajang", "লৌহজং"],
			["Munshiganj Sadar", "মুন্সিগঞ্জ সদর"],
			["Sirajdikhan", "সিরাজদিখান"],
			["Sreenagar", "শ্রীনগর"],
			["Tongibari", "টঙ্গীবাড়ী"],
		],
	},
	{
		name: ["Mymensingh", "ময়মনসিংহ"],
		thanas: [
			["Bhaluka", "ভালুকা"],
			["Dhobaura", "ধোবাউড়া"],
			["Fulbaria", "ফুলবাড়িয়া"],
			["Gafargaon", "গফরগাঁও"],
			["Gouripur", "গৌরীপুর"],
			["Haluaghat", "হালুয়াঘাট"],
			["Ishwarganj", "ঈশ্বরগঞ্জ"],
			["Kotwali", "কোতোয়ালী"],
			["Muktagacha", "মুক্তাগাছা"],
			["Nandail", "নান্দাইল"],
			["Pagla", "পাগলা"],
			["Phulpur", "ফুলপুর"],
			["Tarakanda", "তারাকান্দা"],
			["Trishal", "ত্রিশাল"],
		],
	},
	{
		name: ["Naogaon", "নওগাঁ"],
		thanas: [
			["Atrai", "আত্রাই"],
			["Badalgachhi", "বদলগাছী"],
			["Dhamoirhat", "ধামইরহাট"],
			["Manda", "মান্দা"],
			["Mohadevpur", "মহাদেবপুর"],
			["Naogaon Sadar", "নওগাঁ সদর"],
			["Niamatpur", "নিয়ামতপুর"],
			["Patnitala", "পত্নিতলা"],
			["Porsha", "পোরশা"],
			["Raninagar", "রাণীনগর"],
			["Sapahar", "সাপাহার"],
		],
	},
	{
		name: ["Narail", "নড়াইল"],
		thanas: [
			["Kalia", "কালিয়া"],
			["Lohagara", "লোহাগড়া"],
			["Naragati", "নড়াগাতী"],
			["Narail Sadar", "নড়াইল সদর"],
		],
	},
	{
		name: ["Narayanganj", "নারায়ণগঞ্জ"],
		thanas: [
			["Araihazar", "আড়াইহাজার"],
			["Bandar", "বন্দর"],
			["Fatullah", "ফতুল্লা"],
			["Narayanganj Sadar", "নারায়ণগঞ্জ সদর"],
			["Rupganj", "রূপগঞ্জ"],
			["Siddhirganj", "সিদ্ধিরগঞ্জ"],
			["Sonargaon", "সোনারগাঁও"],
		],
	},
	{
		name: ["Narsingdi", "নরসিংদী"],
		thanas: [
			["Belabo", "বেলাব"],
			["Madhobdi", "মাধবদী"],
			["Monohardi", "মনোহরদী"],
			["Narsingdi Sadar", "নরসিংদী সদর"],
			["Palash", "পলাশ"],
			["Raipura", "রায়পুরা"],
			["Shibpur", "শিবপুর"],
		],
	},
	{
		name: ["Natore", "নাটোর"],
		thanas: [
			["Bagatipara", "বাগাতিপাড়া"],
			["Baraigram", "বড়াইগ্রাম"],
			["Gurudaspur", "গুরুদাসপুর"],
			["Lalpur", "লালপুর"],
			["Naldanga", "নলডাঙ্গা"],
			["Natore Sadar", "নাটোর সদর"],
			["Singra", "সিংড়া"],
		],
	},
	{
		name: ["Netrokona", "নেত্রকোনা"],
		thanas: [
			["Atpara", "আটপাড়া"],
			["Barhatta", "বারহাট্টা"],
			["Durgapur", "দুর্গাপুর"],
			["Kalmakanda", "কলমাকান্দা"],
			["Kendua", "কেন্দুয়া"],
			["Khaliajuri", "খালিয়াজুরী"],
			["Madan", "মদন"],
			["Mohanganj", "মোহনগঞ্জ"],
			["Netrokona Sadar", "নেত্রকোনা সদর"],
			["Purbadhala", "পূর্বধলা"],
		],
	},
	{
		name: ["Nilphamari", "নীলফামারী"],
		thanas: [
			["Dimla", "ডিমলা"],
			["Domar", "ডোমার"],
			["Jaldhaka", "জলঢাকা"],
			["Kishoreganj", "কিশোরগঞ্জ"],
			["Nilphamari Sadar", "নীলফামারী সদর"],
			["Saidpur", "সৈয়দপুর"],
		],
	},
	{
		name: ["Noakhali", "নোয়াখালী"],
		thanas: [
			["Begumganj", "বেগমগঞ্জ"],
			["Chatkhil", "চাটখিল"],
			["Companiganj", "কোম্পানীগঞ্জ"],
			["Hatiya", "হাতিয়া"],
			["Kabirhat", "কবিরহাট"],
			["Senbagh", "সেনবাগ"],
			["Sonaimuri", "সোনাইমুড়ী"],
			["Subarnachar", "সুবর্ণচর"],
			["Sudharam", "সুধারাম"],
		],
	},
	{
		name: ["Pabna", "পাবনা"],
		thanas: [
			["Aminpur", "আমিনপুর"],
			["Ataikula", "আতাইকুলা"],
			["Atgharia", "আটঘরিয়া"],
			["Bera", "বেড়া"],
			["Bhangura", "ভাঙ্গুড়া"],
			["Chatmohar", "চাটমোহর"],
			["Faridpur", "ফরিদপুর"],
			["Ishwardi", "ঈশ্বরদী"],
			["Pabna Sadar", "পাবনা সদর"],
			["Santhia", "সাঁথিয়া"],
			["Sujanagar", "সুজানগর"],
		],
	},
	{
		name: ["Panchagarh", "পঞ্চগড়"],
		thanas: [
			["Atwari", "আটোয়ারী"],
			["Boda", "বোদা"],
			["Debiganj", "দেবীগঞ্জ"],
			["Panchagarh Sadar", "পঞ্চগড় সদর"],
			["Tetulia", "তেতুলিয়া"],
		],
	},
	{
		name: ["Patuakhali", "পটুয়াখালী"],
		thanas: [
			["Bauphal", "বাউফল"],
			["Dashmina", "দশমিনা"],
			["Dumki", "দুমকি"],
			["Galachipa", "গলাচিপা"],
			["Kalapara", "কলাপাড়া"],
			["Mirzaganj", "মির্জাগঞ্জ"],
			["Mohipur", "মহিপুর"],
			["Patuakhali Sadar", "পটুয়াখালী সদর"],
			["Rangabali", "রাঙ্গাবালী"],
		],
	},
	{
		name: ["Pirojpur", "পিরোজপুর"],
		thanas: [
			["Bhandaria", "ভান্ডারিয়া"],
			["Indurkani", "ইন্দুরকানী"],
			["Kawkhali", "কাউখালী"],
			["Mathbaria", "মঠবাড়িয়া"],
			["Nazirpur", "নাজিরপুর"],
			["Nesarabad", "নেছারাবাদ"],
			["Pirojpur Sadar", "পিরোজপুর সদর"],
		],
	},
	{
		name: ["Rajbari", "রাজবাড়ী"],
		thanas: [
			["Baliakandi", "বালিয়াকান্দি"],
			["Goalanda", "গোয়ালন্দ"],
			["Kalukhali", "কালুখালী"],
			["Pangsha", "পাংশা"],
			["Rajbari Sadar", "রাজবাড়ী সদর"],
		],
	},
	{
		name: ["Rajshahi", "রাজশাহী"],
		thanas: [
			["Airport", "বিমানবন্দর"],
			["Bagha", "বাঘা"],
			["Bagmara", "বাগমারা"],
			["Belpukur", "বেলপুকুর"],
			["Boalia", "বোয়ালিয়া"],
			["Chandrima", "চন্দ্রিমা"],
			["Charghat", "চারঘাট"],
			["Damkura", "দামকুড়া"],
			["Durgapur", "দুর্গাপুর"],
			["Godagari", "গোদাগাড়ী"],
			["Karnohar", "কর্ণহার"],
			["Kashiadanga", "কাশিয়াডাঙ্গা"],
			["Katakhali", "কাটাখালী"],
			["Mohanpur", "মোহনপুর"],
			["Motihar", "মতিহার"],
			["Paba", "পবা"],
			["Puthia", "পুঠিয়া"],
			["Rajpara", "রাজপাড়া"],
			["Rajshahi Sadar", "রাজশাহী সদর"],
			["Shah Makhdum", "শাহ মখদুম"],
			["Tanore", "তানোর"],
		],
	},
	{
		name: ["Rangamati", "রাঙ্গামাটি"],
		thanas: [
			["Baghaichhari", "বাঘাইছড়ি"],
			["Barkal", "বরকল"],
			["Belaichhari", "বিলাইছড়ি"],
			["Chandraghona", "চন্দ্রঘোনা"],
			["Jurachhari", "জুরাছড়ি"],
			["Kaptai", "কাপ্তাই"],
			["Kawkhali", "কাউখালী"],
			["Kotwali", "কোতয়ালী"],
			["Langadu", "লংগদু"],
			["Naniarchar", "নানিয়ারচর"],
			["Rajasthali", "রাজস্থলী"],
			["Sajek", "সাজেক"],
		],
	},
	{
		name: ["Rangpur", "রংপুর"],
		thanas: [
			["Badarganj", "বদরগঞ্জ"],
			["Gangachara", "গঙ্গাচড়া"],
			["Kaunia", "কাউনিয়া"],
			["Kotwali", "কোতয়ালী"],
			["Mithapukur", "মিঠাপুকুর"],
			["Pirgacha", "পীরগাছা"],
			["Pirganj", "পীরগঞ্জ"],
			["Taraganj", "তারাগঞ্জ"],
		],
	},
	{
		name: ["Shariatpur", "শরীয়তপুর"],
		thanas: [
			["Bhedarganj", "ভেদরগঞ্জ"],
			["Damudya", "ডামুড্যা"],
			["Gosairhat", "গোসাইরহাট"],
			["Naria", "নড়িয়া"],
			["Padma Bridge South", "পদ্মা সেতু দক্ষিণ"],
			["Palong", "পালং"],
			["Sakhipur", "সখিপুর"],
			["Zajira", "জাজিরা"],
		],
	},
	{
		name: ["Satkhira", "সাতক্ষীরা"],
		thanas: [
			["Ashashuni", "আশাশুনি"],
			["Debhata", "দেবহাটা"],
			["Kalaroa", "কলারোয়া"],
			["Kaliganj", "কালীগঞ্জ"],
			["Patkelghata", "পাটকেলঘাটা"],
			["Satkhira Sadar", "সাতক্ষীরা সদর"],
			["Shyamnagar", "শ্যামনগর"],
			["Tala", "তালা"],
		],
	},
	{
		name: ["Sherpur", "শেরপুর"],
		thanas: [
			["Jhenaigati", "ঝিনাইগাতী"],
			["Nakla", "নকলা"],
			["Nalitabari", "নালিতাবাড়ী"],
			["Sherpur Sadar", "শেরপুর সদর"],
			["Sreebardi", "শ্রীবরদী"],
		],
	},
	{
		name: ["Sirajganj", "সিরাজগঞ্জ"],
		thanas: [
			["Belkuchi", "বেলকুচি"],
			["Chowhali", "চৌহালি"],
			["Enayetpur", "এনায়েতপুর"],
			["Jamuna Bridge West", "যমুনা সেতু পশ্চিম"],
			["Kamarkhanda", "কামারখন্দ"],
			["Kazipur", "কাজিপুর"],
			["Raiganj", "রায়গঞ্জ"],
			["Salanga", "সলংগা"],
			["Shahjadpur", "শাহজাদপুর"],
			["Sirajganj Sadar", "সিরাজগঞ্জ সদর"],
			["Tarash", "তাড়াশ"],
			["Ullapara", "উল্লাপাড়া"],
		],
	},
	{
		name: ["Sunamganj", "সুনামগঞ্জ"],
		thanas: [
			["Bishwamvarpur", "বিশ্বম্ভরপুর"],
			["Chhatak", "ছাতক"],
			["Derai", "দিরাই"],
			["Dharmapasha", "ধর্মপাশা"],
			["Dowarabazar", "দোয়ারাবাজার"],
			["Jagannathpur", "জগন্নাথপুর"],
			["Jamalganj", "জামালগঞ্জ"],
			["Madhyanagar", "মধ্যনগর"],
			["Shalla", "শাল্লা"],
			["Shantiganj", "শান্তিগঞ্জ"],
			["Sunamganj Sadar", "সুনামগঞ্জ সদর"],
			["Tahirpur", "তাহিরপুর"],
		],
	},
	{
		name: ["Sylhet", "সিলেট"],
		thanas: [
			["Airport", "বিমানবন্দর"],
			["Balaganj", "বালাগঞ্জ"],
			["Beanibazar", "বিয়ানীবাজার"],
			["Bishwanath", "বিশ্বনাথ"],
			["Companiganj", "কোম্পানিগঞ্জ"],
			["Fenchuganj", "ফেঞ্চুগঞ্জ"],
			["Golapganj", "গোলাপগঞ্জ"],
			["Gowainghat", "গোয়াইনঘাট"],
			["Jaintapur", "জৈন্তাপুর"],
			["Jalalabad", "জালালাবাদ"],
			["Kanaighat", "কানাইঘাট"],
			["Kotwali", "কোতোয়ালী"],
			["Moglabazar", "মোগলাবাজার"],
			["Osmaninagar", "ওসমানীনগর"],
			["Shahporan", "শাহপরাণ"],
			["South Surma", "দক্ষিণ সুরমা"],
			["Zakiganj", "জকিগঞ্জ"],
		],
	},
	{
		name: ["Tangail", "টাঙ্গাইল"],
		thanas: [
			["Basail", "বাসাইল"],
			["Bhuapur", "ভূঞাপুর"],
			["Delduar", "দেলদুয়ার"],
			["Dhanbari", "ধনবাড়ী"],
			["Ghatail", "ঘাটাইল"],
			["Gopalpur", "গোপালপুর"],
			["Jamuna Bridge East", "যমুনা সেতু পূর্ব"],
			["Kalihati", "কালিহাতী"],
			["Madhupur", "মধুপুর"],
			["Mirzapur", "মির্জাপুর"],
			["Nagarpur", "নাগরপুর"],
			["Sakhipur", "সখিপুর"],
			["Tangail Sadar", "টাঙ্গাইল সদর"],
		],
	},
	{
		name: ["Thakurgaon", "ঠাকুরগাঁও"],
		thanas: [
			["Baliadangi", "বালিয়াডাঙ্গী"],
			["Bhulli", "ভুল্লী"],
			["Haripur", "হরিপুর"],
			["Pirganj", "পীরগঞ্জ"],
			["Ranisankail", "রাণীশংকৈল"],
			["Ruhia", "রুহিয়া"],
			["Thakurgaon Sadar", "ঠাকুরগাঁও সদর"],
		],
	},
]
// Performance optimizations
// 1. Create lookup maps for O(1) access
const DISTRICT_MAP = new Map<string, District>()
const THANA_MAP = new Map<string, Thana[]>()

// Initialize lookup maps once
DISTRICTS.forEach((district) => {
	DISTRICT_MAP.set(district.name[0], district)
	THANA_MAP.set(district.name[0], district.thanas)
})

// 2. Pre-compute district items for better performance
const DISTRICT_ITEMS: PickerItem[] = DISTRICTS.map((district) => ({
	label: `${district.name[0]} / ${district.name[1]}`,
	value: district.name[0],
}))

// Helper functions with optimizations
// Note: getAllDistricts removed as it's not used in the optimized version

const getThanasByDistrict = (districtName: string): Thana[] => {
	return THANA_MAP.get(districtName) || []
}

// Memoized thana items factory
const createThanaItems = (thanas: Thana[]): PickerItem[] => {
	return thanas.map((thana) => ({
		label: `${thana[0]} / ${thana[1]}`,
		value: thana[0],
	}))
}

// Component Props
interface DistrictPickerProps {
	selectedDistrict?: string
	selectedThana?: string
	onDistrictChange: (districtName: string) => void
	onThanaChange: (thanaName: string) => void
	className?: string
	// Error state props
	districtError?: string
	thanaError?: string
}

// Main Component with optimizations
export const DistrictPicker: React.FC<DistrictPickerProps> = memo(
	({
		selectedDistrict,
		selectedThana,
		onDistrictChange,
		onThanaChange,
		className = "",
		districtError,
		thanaError,
	}) => {
		// 3. Use pre-computed district items (no recreation)
		const districtItems = DISTRICT_ITEMS

		// 4. Optimized thana items with memoization
		const thanaItems: PickerItem[] = useMemo(() => {
			if (!selectedDistrict) {
				return []
			}

			const thanas = getThanasByDistrict(selectedDistrict)
			return createThanaItems(thanas)
		}, [selectedDistrict])

		// 5. Memoized event handlers to prevent re-renders
		const handleDistrictChange = useCallback(
			(value: string | number) => {
				onDistrictChange(String(value))
				// Reset thana selection when district changes
				onThanaChange("")
			},
			[onDistrictChange, onThanaChange],
		)

		const handleThanaChange = useCallback(
			(value: string | number) => {
				onThanaChange(String(value))
			},
			[onThanaChange],
		)

		return (
			<View className={`gap-6 ${className}`}>
				{/* District Picker */}
				<View>
					<Text variant="secondary" className="mb-1 text-sm font-medium">
						District
					</Text>
					<Picker
						items={districtItems}
						selectedValue={selectedDistrict || ""}
						onValueChange={handleDistrictChange}
						placeholder="Select district"
						modalTitle="Select district"
						variant={districtError ? "error" : "default"}
					/>
					{districtError && (
						<Text variant="error" className="mt-1 text-sm">
							{districtError}
						</Text>
					)}
				</View>

				{/* Thana Picker */}
				<View>
					<Text variant="secondary" className="mb-1 text-sm font-medium">
						Thana / Upazila
					</Text>
					<Picker
						items={thanaItems}
						selectedValue={selectedThana || ""}
						onValueChange={handleThanaChange}
						placeholder={selectedDistrict ? "Select thana" : "Select district first"}
						modalTitle="Select thana"
						disabled={!selectedDistrict}
						variant={thanaError && selectedDistrict ? "error" : "default"}
					/>
					{thanaError && selectedDistrict && (
						<Text variant="error" className="mt-1 text-sm">
							{thanaError}
						</Text>
					)}
				</View>
			</View>
		)
	},
)

// Add display name for debugging
DistrictPicker.displayName = "DistrictPicker"

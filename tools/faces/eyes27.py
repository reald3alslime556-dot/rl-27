"""The shape of each star's eyes, judged one at a time from his headshot."""
KIND = {
 'round': "Jaxon Smith-Njigba,Kenneth Walker,Derrick Henry,Derek Stingley,Caleb Williams,Bucky Irving,Michael Penix Jr.,Jalen Ramsey,De'Von Achane,Breece Hall,Ja'Marr Chase,Chris Olave,Will Anderson,Davante Adams,Terry McLaurin,A.J. Brown,DeVonta Smith",
 'almond': "Josh Allen,Justin Jefferson,Jalen Hurts,Jahmyr Gibbs,Jonathan Taylor,Brock Purdy,Amon-Ra St. Brown,Brock Bowers,Christian McCaffrey,Micah Parsons,C.J. Stroud,Jared Goff,Jayden Daniels,Baker Mayfield,Pat Surtain,Dak Prescott,Trey McBride,Joe Burrow,Cam Skattebo,J.J. McCarthy,Bryce Young,Stefon Diggs,Cooper DeJean,Ashton Jeanty,Tua Tagovailoa,Tee Higgins",
 'slim': "Geno Smith,Cam Ward,Aidan Hutchinson,Sam Darnold,Trevor Lawrence,Drake Maye,Justin Herbert,Garrett Wilson,Sam LaPorta,Jaxson Dart",
 'squint': "Patrick Mahomes,Bijan Robinson,Saquon Barkley,Puka Nacua,Travis Hunter,Jalen Carter,Nico Collins,Myles Garrett,Shedeur Sanders,Fred Warner,Zay Flowers,Kyle Hamilton,Travis Kelce",
 'hood': "Lamar Jackson,James Cook,Sauce Gardner,Malik Nabers,Jordan Love,Alvin Kamara,CeeDee Lamb",
 'down': "Matthew Stafford,Mike Evans,Bo Nix,Aaron Rodgers,George Kittle,Nick Bosa,T.J. Watt,Maxx Crosby,Drake London,Kyren Williams",
 'up': "Chris Jones,Jared Verse,Roquan Smith,Marvin Harrison Jr.,Derwin James",
 'big': "DK Metcalf"}
EYES = {n: k for k, v in KIND.items() for n in v.split(',')}

// Lesson text, taken from the chapter notes. Order: main, everyday example, step by step, watch it.
const L=(id,title,formula,note,main,ex,steps,watch)=>({id,title,formula,note,ways:[main,ex,steps,watch]});
const LESSONS=[
L('charge','Electric charge','At rest → E &nbsp; Steady velocity → E and B &nbsp; Accelerating → E, B and EM waves','',
"Charge is a basic property of matter. Because of charge, two bodies can attract or repel each other. What a charge produces depends on how it moves. A charge at rest produces only an electric field. A charge moving with constant velocity produces both an electric field and a magnetic field. An accelerating charge also gives out electromagnetic waves. In this chapter we study charges at rest, and that study is called electrostatics.",
"Think of a boat on a lake. A still boat only sits there. A boat moving steadily leaves a steady wake behind it. A boat rocked back and forth sends ripples far away. In the same way, a charge that is shaken sends out waves, such as radio waves and light.",
"Step one. Charge is something that particles like electrons and protons carry. Step two. If the charge is not moving, there is only an electric field around it. Step three. If it moves at a steady velocity, a magnetic field appears as well. Step four. If its velocity changes, it sends out electromagnetic waves. Electrostatics is about step two only.",
"Watch the board. First the charge is at rest, and you see only electric field lines. Next it moves steadily, and circles appear for the magnetic field. Last it oscillates, and rings travel outward. Those rings are electromagnetic waves."),

L('types','Positive and negative charge','Positive = electrons removed &nbsp; Negative = electrons added','',
"There are two kinds of charge, positive and negative. A positive charge sends electric field lines radially outward, in every direction. A body becomes positive when it loses electrons, so we call it electron deficient. A negative charge takes field lines radially inward. A body becomes negative when it gains extra electrons, so it has an excess of electrons. In charging, only electrons move from one body to another.",
"Think of a fountain and a drain. A positive charge is like a fountain, with water flowing out on all sides. A negative charge is like a drain, with water flowing in from all sides. Field lines are not really water, but the directions match.",
"A neutral atom has equal numbers of protons and electrons. Take away two electrons, and two protons are left without partners. So the body is positive. Instead, add two electrons to the neutral atom. Now there are two extra electrons, so it is negative.",
"Watch the blue electrons on the board. When electrons leave, the charge turns positive and the arrows point out. With equal numbers there is no net charge and there are no field lines. When extra electrons arrive, the charge turns negative and the arrows point in."),

L('properties','Properties of charge','q = ±ne &nbsp; e = 1.6 × 10⁻¹⁹ C','',
"Charge has five important properties. First, it is additive. The total charge of a system is the algebraic sum of all its charges, with their signs. Second, it is conserved. Charge cannot be created or destroyed, only moved from one body to another. Third, it is quantised. Any charge is a whole number times e, which is one point six into ten to the power minus nineteen coulomb. Fourth, like charges repel and unlike charges attract. Fifth, charge is invariant, so its value does not change with speed.",
"Think of money. If you have five rupees and owe two rupees, your total is three rupees. That is additivity. If you give a friend one rupee, the money between the two of you stays the same. That is conservation. You also cannot pay less than the smallest coin, and charge cannot be less than one e. That is quantisation.",
"Additive means add with signs, so plus five and minus two make plus three. Conserved means the total before equals the total after. Quantised means you can have one electron or two electrons, but never one and a half. Like signs push apart and unlike signs pull together. Invariant means a fast electron and a slow electron carry the same charge.",
"Watch each tab in turn. The first adds the charges. The second moves electrons while the total stays fixed. The third counts whole electrons. The fourth shows two balls pushing apart. The fifth shows a fast charge keeping the same value."),

L('materials','Conductors, insulators, semiconductors','Silver, copper &nbsp;|&nbsp; wood, plastic &nbsp;|&nbsp; silicon, germanium','',
"Materials are of three types. Conductors, such as silver and copper, have lots of free electrons, so charge flows easily. Insulators, such as wood and plastic, have practically no free electrons, so charge stays where you put it. Semiconductors, such as silicon and germanium, are in between. The flow of electrons in them can be controlled, and that is why computer chips are made from them.",
"Think of students in a school. In a conductor, they are in an open playground and can run anywhere. In an insulator, they must stay on their benches. In a semiconductor, there is a gate, and you decide how many get through.",
"Free electrons are electrons that are not stuck to any one atom. Many free electrons means a conductor. Almost none means an insulator. A few, whose number you can change, means a semiconductor.",
"The electric field is now switched on. In the top bar, electrons drift steadily. In the middle bar, they only shake in their places. In the bottom bar, a few of them move. As the temperature rises, more of them start moving."),

L('friction','Charging by friction','q(rod) = +ne &nbsp; q(cloth) = −ne','',
"In charging by friction, two bodies are rubbed together. Their molecules come very close, so electrons can move from one substance onto the other. The body which loses electrons becomes positive, and the body which gains them becomes negative. For example, when a glass rod is rubbed with silk, the glass becomes positive and the silk becomes negative. The two charges are equal and opposite.",
"You have probably seen this. Rub a plastic comb through dry hair, and it picks up small bits of paper. Electrons moved from your hair to the comb. So the comb became negative and your hair became positive.",
"Start with two neutral bodies. Rub them together. Some electrons cross over. The giver is now short of electrons, so it is positive. The taker has extra electrons, so it is negative. Add the two charges and you still get zero.",
"Watch the blue dots, which are electrons. As the cloth rubs, they leave the glass rod and settle on the silk. For every plus sign left on the rod, there is one electron on the cloth."),

L('induction','Charging by induction','No contact with the charged body. The induced sphere nearest the rod gets the opposite sign.',
'Your page calls induction a temporary method. The shifting of charge is temporary only while the spheres stay in contact. If you separate them (or earth one) before removing the rod, the charge stays.',
"Induction charges a neutral conductor without touching it with the charged body. Place two neutral metal spheres on insulating stands, touching each other. Bring a positive rod near the right sphere. Electrons are pulled towards the rod, so the right sphere becomes negative and the left one positive. Now move the spheres apart while the rod is still there. Then remove the rod. The two spheres keep their opposite charges.",
"Think of children on a playground and an ice cream cart. When the cart comes near one side, the children rush to that side, though nobody touched them. The cart is the charged rod and the children are electrons. If you now close a gate across the middle, each half keeps its own number of children, even after the cart leaves.",
"One, two neutral spheres touch. Two, bring the positive rod close, without touching. Three, electrons move to the side near the rod. Four, separate the spheres. Five, take the rod away. The near sphere stays negative and the far sphere stays positive.",
"Watch the four figures from your notes come alive. Follow the signs when the rod arrives. Then see the spheres separate, and see that the charges remain after the rod leaves."),

L('conduction','Charging by conduction','Identical spheres: each gets (q₁ + q₂) / 2',
'Equal sharing happens only for identical spheres. Spheres of different sizes share unequally.',
"In conduction, also called charging by contact, a charged body touches another body directly. Charge flows from one to the other, and both end up with the same type of charge. For two identical metal spheres, the total charge is shared equally. For example, a sphere with six coulomb touches a sphere with two coulomb. The total is eight coulomb, so each gets four coulomb.",
"Think of two identical tanks joined by a pipe at the bottom. One has six buckets of water and the other has two. Open the pipe, and both settle at four. Identical spheres share charge the same way.",
"Step one, add the two charges with their signs. Step two, divide by two, because the spheres are identical. Step three, that is the charge on each sphere. Keep the sign. For example, plus six and minus two give plus two on each.",
"Watch the spheres come together. Charge moves across while they touch. Then they separate with equal values. You can change the two values and press Touch again."),

L('coulomb',"Coulomb's law",'F = k q₁q₂ / r² &nbsp; k = 1/4πε₀ = 9 × 10⁹ N m² C⁻²<br>ε₀ = 8.85 × 10⁻¹² C² N⁻¹ m⁻², dimensions [M⁻¹L⁻³T⁴A²]<br>In a medium: F = F(vacuum) / εr &nbsp; Vector form: F⃗₁₂ = −F⃗₂₁','',
"Coulomb's law gives the force between two point charges. The force is directly proportional to the product of the charges, and inversely proportional to the square of the distance between them. It acts along the line joining them. In vacuum, F equals k q one q two by r squared, where k is nine into ten to the power nine. In a medium, the force is divided by the dielectric constant. In vector form, the force on the first charge is equal and opposite to the force on the second.",
"Think of the light from a lamp. Go twice as far, and the same light spreads over four times the area, so it looks four times weaker. The electric force also becomes one fourth when the distance doubles. And if you double one charge, the force doubles.",
"Step one, multiply the two charges. Step two, divide by the distance squared. Step three, multiply by nine into ten to the power nine, using coulomb and metre. If the charges have the same sign, they push apart. If the signs differ, they pull together. In water, divide the answer by eighty.",
"Watch the distance change from eighty centimetres to forty. The distance is halved, so the arrows become four times longer. Both arrows always stay equal, even when one charge is bigger."),

L('superposition','Principle of superposition','F⃗net = F⃗₁ + F⃗₂ + … + F⃗ₙ<br>Two forces at angle θ: R = √(F₁² + F₂² + 2F₁F₂ cos θ)','',
"When many charges are present, the force on one charge is the vector sum of the forces due to all the other charges. Each force is found by Coulomb's law, as if the other charges were not there. Then you add them as vectors, using both size and direction. This is the principle of superposition.",
"Imagine two friends pulling a box with ropes. One pulls towards the east and one towards the north. The box moves towards the north east. Each friend pulls as if the other were not there, and the box follows the total.",
"Step one, draw the force on charge one due to charge two. Step two, draw the force due to charge three. Step three, shift the second arrow to the tip of the first. Step four, the arrow from the start to the final tip is the net force.",
"Watch charge three move around charge one. The two thin arrows and the thick resultant change together. The dashed lines show how the two arrows are added."),

L('square','Numerical: charges on a square','r = a/√2 &nbsp; F = kq²/r² = 2kq²/a²<br>F(net) = 2√2 F = 4√2 kq²/a²<br>E at centre = F(net)/q = 4√2 kq/a²',
'The arrows in the printed question run from the centre to all four corners. They mark the diagonals, not the force directions.',
"Here is the numerical. Four charges sit on the corners of a square, and a charge plus q is at the centre. A and B are plus q, while C and D are minus q. All four corners are equally far from the centre, so all four forces have the same size. A repels the centre charge towards C, and C attracts it towards C. B repels it towards D, and D attracts it towards D. So there are two F towards C and two F towards D, at ninety degrees. The resultant is two root two F, pointing straight down, towards side D C.",
"Imagine you stand in the middle of a room. A friend at corner A pushes you away, towards C. A friend at C pulls you, also towards C. The same happens with B and D, towards D. You are dragged equally towards C and towards D, so you slide straight down between them.",
"Step one, the distance from a corner to the centre is a by root two. Step two, one force is two k q squared by a squared. Step three, mark each direction, repel for a positive corner and attract for a negative one. Step four, add the two arrows on each diagonal. Step five, combine the two diagonals using Pythagoras.",
"Watch the charges being placed one at a time. After each one, its force arrow appears and the resultant changes. When all four are in place, the resultant points straight down."),

L('field','Electric field and intensity','E = kQ / r² &nbsp; F = qE<br>Unit N/C, dimensions [M L T⁻³ A⁻¹]','',
"The electric field is the space around a charge in which another charge would feel a force. The field intensity at a point is the force on a unit positive test charge placed there. It is a vector, along the direction of that force. For a point charge Q, E equals k Q by r squared. A charge q placed there feels a force F equals q E. The S I unit of field is newton per coulomb.",
"Think of the heat around a bonfire. The heat is there even when nobody is standing near it. When you step in, you feel it, and farther away it is weaker. The field is there around a charge, and the test charge is what feels it.",
"Put a tiny positive test charge at a point. Measure the force on it. Divide the force by the test charge. That gives the field at that point. The direction of the force is the direction of the field.",
"Watch the test charge circle around and move away. The arrow always points along the line from the source charge. Far away the arrow is short, and close to the source it is long."),

L('fieldlines','Electric field lines','Tangent gives the field direction. Closer lines mean a stronger field.','',
"An electric field line is an imaginary curve drawn so that the tangent at any point gives the direction of the net field there. Put a positive charge on the board, and the lines go radially outward. Now put a negative charge, and the lines bend and enter it. Field lines start on positive charge and end on negative charge. For a single charge, they start or end at infinity. In a charge free region they are continuous curves. They never form closed loops, and two lines never cross.",
"Think of iron filings around a magnet, which show a pattern you cannot otherwise see. Field lines are a picture of the electric field in the same way. Where the lines are crowded, the push is strong. Where they are spread out, the push is weak.",
"One, lines come out of plus and go into minus. Two, the arrow shows which way a positive test charge would be pushed. Three, two lines cannot cross, because the field at one point cannot have two directions. Four, in electrostatics the lines do not form closed loops.",
"The board is cleared. First a positive charge is placed, and lines spread outward. Now a negative charge is placed, and the lines bend towards it. Next it is changed to positive, and the two sets of lines push away from each other."),

L('dipole','Electric dipole and dipole moment','p = q × 2l &nbsp; direction: from − to + &nbsp; unit C m','',
"An electric dipole is a pair of equal and opposite charges separated by a small distance, written as two l. Its strength is measured by the dipole moment p. p equals either charge multiplied by the separation. The dipole moment is a vector, and it points from the negative charge to the positive charge. Its S I unit is coulomb metre. The total charge of a dipole is zero, but its field is not zero.",
"Think of a small bar magnet with two opposite ends. A dipole is the electric version, with a plus end and a minus end. A water molecule is a real example of a dipole.",
"Take plus q and minus q. Keep them a small distance apart. Multiply q by that distance, and that is p. Draw its arrow from minus to plus. Notice that the field lines between them run the other way, from plus to minus.",
"Watch the two charges move apart and together. The p arrow grows as the separation grows. When the charges come very close, the field farther away becomes very weak."),

L('axial','Field on the axis of a dipole','E = kq/(r−l)² − kq/(r+l)² = 2kpr/(r²−l²)²<br>Short dipole: E ≈ 2kp/r³, along p','',
"The axis of a dipole is the line passing through both charges. Take a point P on the axis, at distance r from the centre. P is nearer to plus q, at distance r minus l, and farther from minus q, at r plus l. So the field of plus q is larger. The two fields are opposite, so we subtract them. For a short dipole, E equals two k p by r cube, along the direction of p.",
"Think of a tug of war between two unequal players. The nearer charge pushes harder than the farther charge pulls. The point P feels only the difference, and the nearer charge wins.",
"Step one, write the field of plus q, using the distance r minus l. Step two, write the field of minus q, using r plus l. Step three, subtract the second from the first. Step four, when r is much bigger than l, ignore l squared. You are left with two k p by r cube.",
"Watch point P move away from the dipole. Both arrows shrink, and so does their difference. Far away, the exact value and the short dipole formula become almost equal."),

L('equator','Field on the perpendicular bisector','E = kp/(r² + l²)^(3/2) ≈ kp/r³, opposite to p','',
"The perpendicular bisector is also called the equatorial line. A point P on it is equally far from both charges, at a distance root of r squared plus l squared. So the two fields are equal in size. Their perpendicular components cancel each other. Their components parallel to the dipole add. The net field is two E cos theta. For a short dipole it is k p by r cube, pointing opposite to p. It is half of the axial field at the same distance.",
"Two friends pull you with equal force, one up and to the left, the other down and to the left. The upward pull and the downward pull cancel. Both leftward pulls remain. So you move only to the left, which is from the plus side towards the minus side.",
"Step one, both distances are equal, so both fields are equal. Step two, split each field into two parts. Step three, the up and down parts cancel. Step four, the sideways parts add, giving two E cos theta. Step five, cos theta is l divided by the distance to a charge.",
"Watch the dashed parts. The vertical ones are equal and opposite, so they vanish. The horizontal ones join to make the resultant, which points from plus towards minus."),

L('particle','Charged particle in a field','F = qE = ma &nbsp; so a = qE/m','',
"A charge q in an electric field E feels a force F equals q E. By Newton's second law, the force also equals mass times acceleration. So the acceleration is q E by m. A positive charge accelerates along the field, and a negative charge accelerates against it. A neutral particle is not affected. Since the electron is much lighter than the proton, its acceleration is much greater.",
"It is like a ball falling under gravity. Gravity pulls on a mass, and an electric field pushes on a charge. The difference is that charge has two signs, so some particles go forward and some go backward.",
"Step one, find the force, q times E. Step two, divide the force by the mass, and that is the acceleration. Step three, use the equations of motion, such as s equals half a t squared.",
"Watch the three particles being released. The proton moves along the field. The electron moves against the field, and much faster. The neutron does not move at all. The speeds on screen are scaled down so that you can see them."),

L('torque','Torque on a dipole in a uniform field','τ = qE × 2l sin θ = pE sin θ &nbsp; τ⃗ = p⃗ × E⃗','',
"Place a dipole in a uniform electric field at an angle theta. The plus charge feels a force q E along the field, and the minus charge feels an equal force the opposite way. The net force is zero, but the two forces do not act along the same line, so they turn the dipole. Torque is force times perpendicular distance, which gives p E sine theta. At zero degrees the dipole is in stable equilibrium. At one hundred and eighty degrees it is in unstable equilibrium. At ninety degrees the torque is maximum, equal to p E.",
"Think of turning a steering wheel with two hands. One hand pushes up and the other pulls down. The wheel does not go anywhere, but it turns. The two forces on a dipole turn it in the same way.",
"The forces are equal and opposite, so the dipole does not move away. The gap between the two force lines is two l sine theta. Force times gap is q E into two l sine theta. Since q into two l is p, the torque is p E sine theta.",
"Watch the dipole being released from a large angle. It swings and settles along the field, which is stable equilibrium. When it is exactly opposite to the field it can stay still, but the smallest push turns it around."),

L('density','Continuous charge distribution','λ = Q/L (C/m) &nbsp; σ = Q/A (C/m²) &nbsp; ρ = Q/V (C/m³)','',
"Often charge is spread smoothly over a body, and then we use charge density. Along a wire we use linear charge density, lambda, which is charge per unit length. On a surface we use surface charge density, sigma, which is charge per unit area. Inside a volume we use volume charge density, rho, which is charge per unit volume.",
"Think of counting people. On a queue, you ask how many per metre. In a field, how many per square metre. In a tall building, how many per cubic metre. Charge is measured in the same three ways.",
"First look at the shape. If it is a line, divide the charge by the length. If it is a sheet, divide by the area. If it is a solid, divide by the volume.",
"Watch the same charge being spread along a longer wire. The dots move apart, so lambda becomes smaller. Then see the same idea on a sheet and in a block."),

L('ring','Field due to a charged ring','On the axis: E = kQx/(R² + x²)^(3/2)<br>Centre: E = 0 &nbsp; Maximum at x = R/√2',
'Correct this on your page: E = kQ/R² at the surface and kQ/r² outside belong to a charged spherical shell, not a ring.',
"Take a ring of radius R with charge Q spread evenly over it. At the centre, the fields from opposite pieces cancel, so the field is zero. At a point on the axis, at distance x from the centre, the sideways parts cancel and only the parts along the axis add. The result is k Q x, divided by R squared plus x squared raised to the power three by two. Very far from the ring, it behaves like a point charge.",
"Imagine friends standing in a circle around you, all pushing equally. At the centre the pushes cancel. Now climb straight up above the circle. Every push has an upward part, and those upward parts add.",
"At the centre, each piece of the ring has a partner exactly opposite, so they cancel. Now move along the axis. The sideways parts still cancel, but the forward parts add. Very far away, the whole ring looks like one dot of charge Q.",
"Watch point P travel along the axis. The field starts at zero, rises to a maximum at R by root two, and then falls."),

L('flux','Electric flux','Φ = E⃗·A⃗ = EA cos θ &nbsp; unit N m² C⁻¹',
'Correct this on your page: case 3 is θ = 180° (cos 180° = −1). cos 120° is −0.5, not −1.',
"Electric flux measures the number of field lines crossing a surface. Flux equals E A cos theta, where theta is the angle between the field and the area vector. The area vector is perpendicular to the surface. When theta is zero, the flux is maximum, equal to E A. When theta is ninety degrees, the field only slides along the surface, so the flux is zero. When theta is one hundred and eighty degrees, the field is opposite to the area vector, and the flux is minus E A.",
"Think of holding a hoop in the rain. Face it to the rain, and the most drops pass through. Turn it edge on, and no drops pass through. The hoop is the surface and the rain is the field.",
"Draw an arrow straight out of the surface, and that is the area vector. Find the angle between this arrow and the field. Take its cosine and multiply by E and A. Zero degrees gives plus one, ninety gives zero, and one hundred and eighty gives minus one.",
"Watch the disc rotate slowly. Count the bright field lines passing through it. Their number falls to zero at ninety degrees, and after that the flux turns negative."),

L('gauss','Gauss theorem','Φ = ∮ E⃗·dA⃗ = q(enclosed) / ε₀','',
"Gauss theorem says that the total electric flux through a closed surface equals the net charge enclosed by it divided by epsilon naught. Only the charges inside the surface count. A charge outside sends lines in and out again, so its total flux is zero. The shape and size of the surface do not change the answer. This imagined closed surface is called a Gaussian surface.",
"Think of a closed net around some water taps under water. The water flowing out through the net depends only on the taps inside. Water from a tap outside goes in on one side and out on the other, so it adds nothing to the total.",
"Imagine a closed surface. Look only at the charges inside it. Add them with their signs. Divide by epsilon naught. That is the total flux.",
"Watch one charge move in and out of the surface. The flux changes only when the charge crosses the boundary. Moving it around inside changes nothing."),

L('applications','Applications of Gauss theorem','Sphere: E = q/4πε₀r² &nbsp; Wire: E = λ/2πε₀r &nbsp; Sheet: E = σ/2ε₀','',
"Gauss theorem makes it easy to find the field when the charge is spread symmetrically. Choose one of the three cases. For a charged conducting sphere, take a sphere around it as the Gaussian surface. For an infinitely long straight wire, take a cylinder around it. For an infinite plane sheet, take a cylinder passing through the sheet. In every case, the field crosses the useful part of the surface at ninety degrees. So it is parallel to the area vector, and cos zero is one.",
"Think of the layers of an onion. The surface you choose follows the shape of the charge, like a layer around it. Every point on the useful part is equally far from the charge. So the field has the same size all over it, and E can be taken out of the integral.",
"Step one, choose a surface with the same symmetry as the charge. Step two, find where the field lines cross it at ninety degrees. Step three, the flux is E times that area. Step four, put it equal to the enclosed charge by epsilon naught. Step five, solve for E.",
"Watch all three cases one after another. Each time the surface draws itself, the view zooms into one crossing point, shows the ninety degree angle, and zooms back out."),

L('spheres','Non-conducting spheres: hollow and solid','Hollow: inside 0, surface kQ/R², outside kQ/r²<br>Solid: centre 0, inside kQr/R³, surface kQ/R², outside kQ/r²',
'Correct this on your page: at the centre of a uniformly charged solid sphere E = 0, not kQ/R².',
"Now compare two non-conducting spheres. A charged hollow sphere behaves like a conducting sphere. The field inside is zero, at the surface it is k Q by R squared, and outside it is k Q by r squared. In a uniformly charged solid sphere, the charge is spread through the whole volume. At the centre the field is zero. It increases in proportion to r up to the surface, and then falls as one by r squared.",
"Imagine going down a very deep mine towards the centre of the earth. At the very centre you would feel no gravity, because the mass around you pulls equally from all sides. The centre of a solid charged sphere is like that.",
"Draw a Gaussian sphere of radius r inside the ball. Only the charge within it counts, and that charge grows as r cube. The area grows as r squared. So the field grows as r. When r is zero, nothing is enclosed, so the field is zero.",
"Watch the probe move out from the centre. In the solid sphere the field climbs in a straight line. In the hollow sphere it stays zero and then jumps at the surface. Outside, both are the same.")
];
const CASES={
sphere:"Charged conducting sphere. The Gaussian surface is a sphere of radius r around it. The field is radial, so it meets the surface at ninety degrees everywhere. The flux is E times four pi r squared, and it equals q by epsilon naught. So E equals k q by r squared. Inside the conductor, the field is zero.",
wire:"Infinitely long straight wire with linear charge density lambda. The Gaussian surface is a cylinder of radius r and length l. The field meets the curved surface at ninety degrees. It only slides along the two flat ends, so they give no flux. E times two pi r l equals lambda l by epsilon naught. So E equals two k lambda by r.",
sheet:"Infinite plane sheet with surface charge density sigma. The Gaussian surface is a cylinder passing through the sheet. The field crosses both flat ends at ninety degrees, and runs along the curved side. So two E A equals sigma A by epsilon naught. E equals sigma by two epsilon naught, and it does not depend on distance."
};
const sentences=s=>s.split(/(?<=[.?!])\s+/);
if(typeof module!=='undefined')module.exports={LESSONS,CASES,sentences};

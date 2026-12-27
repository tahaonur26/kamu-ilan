# Firebase dosyasını ve bildirim yetkisini Xcode projesine ekler
require 'xcodeproj'
p = Xcodeproj::Project.open('ios/App/App.xcodeproj')
t = p.targets.find { |x| x.name == 'App' }
g = p.main_group.find_subpath('App', true)
t.resources_build_phase.add_file_reference(g.new_file('GoogleService-Info.plist'))
t.build_configurations.each { |c| c.build_settings['CODE_SIGN_ENTITLEMENTS'] = 'App/App.entitlements' }
p.save
